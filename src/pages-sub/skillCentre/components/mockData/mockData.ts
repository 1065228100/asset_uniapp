export function useSkillMockData() {
  const mockVerifiedData = [
    { name: '门窗五金配件', index: 0, active: true, children: [{ name: '技能1-1' }] },
    { name: '技能2', index: 1, active: false, children: [{ name: '技能2-1' }] },
    { name: '技能3', index: 2, active: false, children: [{ name: '技能3-1' }] },
  ]

  const mockWaitVerifiedData = [
    { name: '门窗五金配件', index: 0, active: true, children: [{ name: '技能1-1' }] },
    { name: '技能2', index: 1, active: false, children: [{ name: '技能2-1' }] },
    { name: '技能3', index: 2, active: false, children: [{ name: '技能3-1' }] },
  ]
  return { mockVerifiedData, mockWaitVerifiedData }
}
