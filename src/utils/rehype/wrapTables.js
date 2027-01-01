/**
 * 本文の幅に収まらない表を、ページではなく表の中で横スクロールさせるために囲む。
 */
export const rehypeWrapTables = () => tree => {
  const visit = node => {
    node.children = node.children?.map(child => {
      if (child.type !== "element" || child.tagName !== "table") {
        visit(child);
        return child;
      }
      return {
        type: "element",
        tagName: "div",
        properties: { className: ["table-scroll"], tabIndex: 0 },
        children: [child],
      };
    });
  };
  visit(tree);
};
