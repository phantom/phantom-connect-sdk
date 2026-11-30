import baseConfig from "../../eslint.shared.mjs";

export default [
  ...baseConfig,
  {
    files: ["src/**/*.ts"],
    ignores: ["src/utils/requests.ts"],
    rules: {
      "no-restricted-globals": [
        "error",
        { globals: ["fetch", "XMLHttpRequest", "WebSocket", "EventSource"], checkGlobalObject: true },
      ],
    },
  },
  {
    files: ["src/**/*.ts"],
    ignores: [
      "src/auth/DeviceCodeAuthProvider.ts",
      "src/auth/callback-server.ts",
      "src/auth/dcr.ts",
      "src/auth/oauth.ts",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "axios",
                "node:http",
                "http",
                "node:https",
                "https",
                "node-fetch",
                "cross-fetch",
                "undici",
                "got",
                "ky",
                "ws",
              ],
              message: "Use the request helper for outbound requests.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/**/*.ts"],
    ignores: ["src/utils/solana.ts"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "ImportSpecifier[imported.name='Connection'][parent.source.value='@solana/web3.js']:not([importKind='type']):not([parent.importKind='type'])",
          message: "Use createSolanaConnection for Solana RPC.",
        },
      ],
    },
  },
];
