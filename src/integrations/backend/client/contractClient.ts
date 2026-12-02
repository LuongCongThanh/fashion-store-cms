// Lớp typed mỏng trên HttpClient: method, path, path params, query, body và response suy từ `paths` của API Contract
// đang pin (ADR 0003, issue 06). Transport, refresh 401, chuẩn hoá lỗi và huỷ request vẫn là của HttpClient.
// Endpoint đã chuyển dùng lớp này; endpoint cũ vẫn gọi HttpClient với path tự do cho tới slice của nó.
import type { HttpClient } from '@integrations/backend/client/httpClient'
import type { paths } from '@integrations/backend/generated/api.generated'

export type ContractMethod = 'delete' | 'get' | 'patch' | 'post' | 'put'

/** Tiền tố của mọi path trong contract; `baseURL` của HttpClient đã chứa nó nên caller bỏ đi. */
type ApiPrefix = '/api/v1'
type Route<P> = P extends `${ApiPrefix}${infer R}` ? R : never

/** Path (không có `/api/v1`) có operation cho method `M` trong contract đang pin. */
export type ContractPath<M extends ContractMethod> = {
  [P in keyof paths]: paths[P] extends Record<M, object> ? Route<P> : never
}[keyof paths]

type Operation<P extends string, M extends ContractMethod> = paths[`${ApiPrefix}${P}` & keyof paths][M]

type JsonOf<T> = T extends { content: { 'application/json': infer B } } ? B : undefined
type SuccessStatus = 200 | 201 | 202 | 204

/** Body thành công (2xx) của operation; 204 không body là `undefined`. */
export type ContractResponse<P extends ContractPath<M>, M extends ContractMethod> =
  Operation<P, M> extends { responses: infer R }
    ? { [S in keyof R]: S extends SuccessStatus ? JsonOf<R[S]> : never }[keyof R]
    : never

/** Body JSON của request; `undefined` khi operation không nhận body. */
export type ContractBody<P extends ContractPath<M>, M extends ContractMethod> =
  Operation<P, M> extends { requestBody: infer B } ? JsonOf<B> : undefined

type ParametersOf<O> = O extends { parameters: infer X } ? X : never
type PathParamsOf<O> = ParametersOf<O> extends { path: infer A } ? A : undefined
type QueryOf<O> = ParametersOf<O> extends { query?: infer Q } ? Q : undefined

/** Field nào có giá trị thì bắt buộc, operation không có thì cấm truyền. */
type IsAbsent<V> = [V] extends [never] ? true : [V] extends [undefined] ? true : false
type Slot<K extends string, V> = IsAbsent<V> extends true ? { [_ in K]?: never } : { [_ in K]: V }
type OptionalSlot<K extends string, V> = IsAbsent<V> extends true ? { [_ in K]?: never } : { [_ in K]?: V }

export type ContractInit<P extends ContractPath<M>, M extends ContractMethod> = {
  signal?: AbortSignal
  /** Không gắn token, không refresh (login, refresh, quên/đặt lại mật khẩu). */
  skipAuth?: boolean
  /** Gắn token nhưng 401 không kích hoạt refresh (logout). */
  noRefresh?: boolean
} & Slot<'path', PathParamsOf<Operation<P, M>>> &
  OptionalSlot<'query', QueryOf<Operation<P, M>>> &
  Slot<'body', ContractBody<P, M>>

type RequiredKeys<T> = { [K in keyof T]-?: object extends Pick<T, K> ? never : K }[keyof T]
/** `init` chỉ bắt buộc khi operation có path params hoặc body bắt buộc. */
type InitArgs<P extends ContractPath<M>, M extends ContractMethod> = [RequiredKeys<ContractInit<P, M>>] extends [never]
  ? [init?: ContractInit<P, M>]
  : [init: ContractInit<P, M>]

// `NoInfer`: chỉ path quyết định operation, `init` được kiểm theo operation đó chứ không kéo `P` sang path khác.
type Call<M extends ContractMethod> = <P extends ContractPath<M>>(
  path: P,
  ...init: NoInfer<InitArgs<P, M>>
) => Promise<ContractResponse<P, M>>

export interface ContractClient {
  get: Call<'get'>
  post: Call<'post'>
  put: Call<'put'>
  patch: Call<'patch'>
  delete: Call<'delete'>
}

interface LooseInit {
  signal?: AbortSignal
  skipAuth?: boolean
  noRefresh?: boolean
  path?: Record<string, number | string>
  query?: Record<string, unknown>
  body?: unknown
}

export function createContractClient(http: HttpClient): ContractClient {
  function send(method: ContractMethod, path: string, init: LooseInit = {}): Promise<unknown> {
    const { body, ...opts } = init
    if (method === 'get' || method === 'delete') return http[method](path, opts)
    return http[method](path, body, opts)
  }
  // Ép kiểu chỉ ở đây, mỗi method một lần: HttpClient trả `unknown`; kiểu response đã được `Call` suy từ contract.
  const loose = (init: unknown) => init as LooseInit | undefined
  const get: Call<'get'> = (path, ...init) =>
    send('get', path, loose(init[0])) as Promise<ContractResponse<typeof path, 'get'>>
  const post: Call<'post'> = (path, ...init) =>
    send('post', path, loose(init[0])) as Promise<ContractResponse<typeof path, 'post'>>
  const put: Call<'put'> = (path, ...init) =>
    send('put', path, loose(init[0])) as Promise<ContractResponse<typeof path, 'put'>>
  const patch: Call<'patch'> = (path, ...init) =>
    send('patch', path, loose(init[0])) as Promise<ContractResponse<typeof path, 'patch'>>
  const remove: Call<'delete'> = (path, ...init) =>
    send('delete', path, loose(init[0])) as Promise<ContractResponse<typeof path, 'delete'>>
  return { get, post, put, patch, delete: remove }
}
