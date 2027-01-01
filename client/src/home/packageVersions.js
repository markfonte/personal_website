import client from "../../package.json" with { type: "json" };
import api from "../../../api/package.json" with { type: "json" };

const versions = {
  ...client.dependencies,
  ...client.devDependencies,
  ...api.dependencies,
};

// "React 19", with the number from package.json so it never goes out of date.
export function withVersion(name, packageName) {
  return `${name} ${versions[packageName].match(/\d+/)[0]}`;
}
