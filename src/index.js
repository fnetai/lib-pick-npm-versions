import listNpmVersions from "@flownet/lib-list-npm-versions";

export default async ({
    name,
    count = 2
}) => {
    const versionsList = await listNpmVersions({ name, groupBy: { major: true } });

    let versions = [];

    versions = versionsList.slice(0, count).map(version => version[1][0]);

    const patchRange = versions.map(version => '^' + version).join(" || ");
    const minorRange = versions.map(version => {
        const [major, minor] = version.split('.');
        return '^' + major + '.' + minor;
    }).join(" || ");
    const majorRange = versions.map(version => {
        const [major] = version.split('.');
        return '^' + major;
    }).join(" || ");

    return {
        versions,
        patchRange,
        minorRange,
        majorRange
    };
}