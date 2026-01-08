export function usesSkillsModel(dataList, techniqueObjs) {
  function adjustParentName(treeData, targetId, delta) {
    function traverse(nodes, topParent) {
      for (const node of nodes) {
        const currentTop = topParent || node

        if (node.techniqueId === targetId) {
          currentTop.selectNum = currentTop.selectNum + delta
          currentTop.name = currentTop.nameCopy
          if (currentTop.selectNum !== 0) {
            currentTop.name = currentTop.nameCopy + currentTop.selectNum
          }
          return true
        }

        if (node.children && node.children.length) {
          if (traverse(node.children, currentTop)) {
            return true
          }
        }
      }
      return false
    }

    traverse(treeData, null)
  }

  function addSkills() {
    if (techniqueObjs.value.length === 0) {
      uni.showToast({ title: '请选择技能', icon: 'none' })
      return
    }
    uni.navigateTo({
      url: '/pages-sub/skillCentre/previewSkill',
      success: (res) => {
        res.eventChannel.emit('previewSkill', techniqueObjs.value)
      },
    })
  }

  return { adjustParentName, addSkills }
}
