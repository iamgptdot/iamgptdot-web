import stylistic from "@stylistic/eslint-plugin";

const sections = [
  "import",
  "export",
  "function",
  "class",
  "multiline-block-like",
  { selector: "Program > VariableDeclaration", lineMode: "multiline" },
  { selector: "Program > ExpressionStatement", lineMode: "multiline" },
];

export default [
  { ignores: ["dist/**"] },
  {
    files: ["**/*.js"],
    plugins: { "@stylistic": stylistic },
    rules: {
      "@stylistic/padding-line-between-statements": [
        "error",
        { blankLine: "always", prev: sections, next: "*" },
        { blankLine: "always", prev: "*", next: [...sections, "multiline-return"] },
        { blankLine: "any", prev: "import", next: "import" },
      ],
    },
  },
];
