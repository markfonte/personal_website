import react from "eslint-plugin-react";

const config = [
    { ignores: ["dist/**"] },
    react.configs.flat.recommended,
    react.configs.flat["jsx-runtime"],
    {
        files: ["**/*.js", "**/*.jsx"],

        settings: {
            react: {
                version: "detect",
            },
        },

        rules: {
            "linebreak-style": 1,
        },
    },
];

export default config;
