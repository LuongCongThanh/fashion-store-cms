import { describe, expect, it } from 'vitest'

import type { Category } from '@modules/categories/lib/api/categories.api'

import { planCategoryMove } from './categoryTree'

function category(id: string, sortOrder: number, parentId: string | null = null): Category {
  return { id, name: id, slug: id, parentId, description: null, sortOrder, isVisible: true }
}

describe('planCategoryMove', () => {
  const tree = [category('a', 0), category('b', 10), category('c', 20), category('a1', 0, 'a'), category('a2', 5, 'a')]

  it('swaps a category with its neighbour and patches only those two', () => {
    expect(planCategoryMove(tree, 'c', 'up')).toEqual([
      { id: 'c', sortOrder: 10 },
      { id: 'b', sortOrder: 20 },
    ])
    expect(planCategoryMove(tree, 'a', 'down')).toEqual([
      { id: 'b', sortOrder: 0 },
      { id: 'a', sortOrder: 10 },
    ])
  })

  it('gives siblings that share a sortOrder distinct values so the new order holds', () => {
    const tied = [category('a', 0), category('b', 0), category('c', 0)]
    expect(planCategoryMove(tied, 'c', 'up')).toEqual([
      { id: 'c', sortOrder: 1 },
      { id: 'b', sortOrder: 2 },
    ])
    expect(planCategoryMove(tied, 'a', 'down')).toEqual([
      { id: 'a', sortOrder: 1 },
      { id: 'c', sortOrder: 2 },
    ])
    const tiedChildren = [...tied, category('x', 0, 'a'), category('y', 0, 'a')]
    expect(planCategoryMove(tiedChildren, 'b', 'in')).toEqual([
      { id: 'b', parentId: 'a', sortOrder: 2 },
      { id: 'y', sortOrder: 1 },
    ])
    expect(planCategoryMove(tiedChildren, 'x', 'out')).toEqual([
      { id: 'x', parentId: null, sortOrder: 1 },
      { id: 'b', sortOrder: 2 },
      { id: 'c', sortOrder: 3 },
    ])
  })

  it.each(['up', 'down', 'in', 'out'] as const)('plans nothing for a category whose parent is missing (%s)', (move) => {
    expect(planCategoryMove([...tree, category('orphan', 0, 'gone')], 'orphan', move)).toEqual([])
  })

  it('moves a category in as the last child of the sibling above', () => {
    expect(planCategoryMove(tree, 'b', 'in')).toEqual([{ id: 'b', parentId: 'a', sortOrder: 6 }])
    expect(planCategoryMove(tree, 'c', 'in')).toEqual([{ id: 'c', parentId: 'b', sortOrder: 0 }])
  })

  it('moves a category out to right after its former parent', () => {
    expect(planCategoryMove(tree, 'a1', 'out')).toEqual([{ id: 'a1', parentId: null, sortOrder: 1 }])
    const tight = [category('a', 0), category('b', 1), category('a1', 0, 'a')]
    expect(planCategoryMove(tight, 'a1', 'out')).toEqual([
      { id: 'a1', parentId: null, sortOrder: 1 },
      { id: 'b', sortOrder: 2 },
    ])
  })

  it.each([
    ['a', 'up'],
    ['c', 'down'],
    ['a', 'in'],
    ['a', 'out'],
    ['missing', 'up'],
  ] as const)('plans nothing for %s %s', (id, move) => {
    expect(planCategoryMove(tree, id, move)).toEqual([])
  })
})
