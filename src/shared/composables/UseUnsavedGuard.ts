import { useEventListener } from '@vueuse/core'
import { toValue } from 'vue'
import { onBeforeRouteLeave, onBeforeRouteUpdate } from 'vue-router'

import type { MaybeRefOrGetter } from 'vue'

import { useT } from '@i18n/i18n'
import { useConfirm } from '@shared/components/confirm/UseConfirm'
export function useUnsavedGuard(dirty: MaybeRefOrGetter<boolean>) {
  const confirm = useConfirm()
  const { t } = useT()
  const canLeave = () => !toValue(dirty) || confirm({ title: t('common.unsaved'), color: 'error' })
  onBeforeRouteLeave(canLeave)
  onBeforeRouteUpdate((to, from) => to.path === from.path || canLeave())
  useEventListener(window, 'beforeunload', (event) => {
    if (toValue(dirty)) {
      event.preventDefault()
      // Chrome/Edge cũ vẫn cần returnValue để hiện hộp thoại rời trang.
      // eslint-disable-next-line @typescript-eslint/no-deprecated
      event.returnValue = ''
    }
  })
}
