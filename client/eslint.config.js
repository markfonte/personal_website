import react from "eslint-plugin-react";
import { version as reactVersion } from "react";

const config = [
    { ignores: ["dist/**"] },
    react.configs.flat.recommended,
    react.configs.flat["jsx-runtime"],
    {
        files: ["**/*.js", "**/*.jsx"],

        settings: {
            react: {
                // "detect" crashes on ESLint 10. Once eslint-plugin-react ships PR #4022,
                // go back to it and drop the eslint override in package.json.
                version: reactVersion,
            },
        },

        rules: {
            "linebreak-style": 1,
            // Safari's on/off switch, which the plugin doesn't know yet.
            "react/no-unknown-property": ["error", { ignore: ["switch"] }],
        },
    },
];

export default config;
