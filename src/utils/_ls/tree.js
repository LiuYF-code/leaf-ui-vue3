/**
 * 获取指定节点的所有父节点key
 *
 * @param tree 树
 * @param targetKey 目标key
 * @param fieldNames 字段名 例如: { key: 'id', title: 'name', children: 'children' }
 * @param parents parents
 * @returns 父节点key数组
 */
const getParentKeys = (tree, targetKey, fieldNames, parents = []) => {
    for (const node of tree) {
        const key = node[fieldNames.key]

        if (key === targetKey) {
            return parents
        }

        if (node.children?.length) {
            const result = getParentKeys(
                node.children,
                targetKey,
				fieldNames,
                [...parents, key]
            )

            if (result.length) {
                return result
            }
        }
    }
    return []
}

export { getParentKeys }
