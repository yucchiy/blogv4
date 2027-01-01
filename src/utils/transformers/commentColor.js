/**
 * github-light-default のコメント色は灰色の地の上で薄いので、少し濃い灰色に置き換える。
 */
export const transformerCommentColor = () => ({
  span(node) {
    const { style } = node.properties;
    if (typeof style !== "string") return;
    node.properties.style = style.replace(
      /--shiki-light:\s*#6e7781/i,
      "--shiki-light:#59636e"
    );
  },
});
