const JAPANESE =
  "\\p{Script=Hiragana}\\p{Script=Katakana}\\p{Script=Han}ー々、。「」『』（）！？：・〜";
const AFTER_PUNCTUATION = /(?<=[、。！？」』）])[ \t]*\n/gu;
const BETWEEN_JAPANESE = new RegExp(
  `(?<=[${JAPANESE}])[ \\t]*\\n(?=[${JAPANESE}])`,
  "gu"
);

/**
 * 1 文ごとに改行した原稿で、改行が文の間の空白として表示されないようにする。
 */
export const remarkJoinJapaneseLines = () => tree => {
  const visit = node => {
    if (node.type === "text") {
      node.value = node.value
        .replace(AFTER_PUNCTUATION, "")
        .replace(BETWEEN_JAPANESE, "");
    }
    node.children?.forEach(visit);
  };
  visit(tree);
};
