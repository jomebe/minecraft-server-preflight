# Minecraft Server Preflight

A free, read-only inventory for Minecraft Java server updates. Compare the layout of a stopped server with an extracted backup before you start a test restore. One Node.js file, no packages, no network requests.

**[Open the free 12-step maintenance checklist](https://jomebe.github.io/minecraft-server-preflight/)** to plan a rollback, rehearse the restore and export a Markdown handoff. No install or server access required. Save the export before closing the tab.

## Quick start

Download [preflight.cjs](./preflight.cjs) and run it with Node.js 20 or newer. Point it at the folder containing your server.properties file.

    node preflight.cjs "D:\server"
    node preflight.cjs "D:\test-restore"

On Linux or macOS you can also compare the reports directly.

    node preflight.cjs /srv/minecraft > before.txt
    node preflight.cjs /tmp/test-restore > restored.txt
    diff -u before.txt restored.txt

### Example

    Minecraft Java | pre-update inventory
    server.properties: present
    World folders with level.dat: 2
      "other" / DIM-1
      "world" / region, playerdata
    mods: 1 JAR
    plugins: 1 JAR
    Disabled JARs (.jar.disabled): 1
    Check custom paths separately. Test a restore before replacing live files.

If the original has two world folders and the restored copy has none, first check whether the ZIP added a wrapper directory. If the path is right, check your backup exclusions. A missing playerdata folder deserves a closer look if it existed before.

## What the report covers

- Checks for server.properties without opening it or printing its values.
- Finds direct child folders containing level.dat. Lists familiar subdirectories, including DIM-1 and DIM1.
- Counts top-level JAR files in mods and plugins and reports disabled files separately.
- Skips symlink entries and nested mod folders. Check nonstandard world locations manually.
- Reports world folder names. Review them before sharing a report.

Matching counts do not guarantee matching files. Always boot a separate test copy with the correct server version and check a known build, inventory and dimension before switching over. Keep your original backup.

Run the fixture test with **node --test preflight.test.cjs**. It creates and removes a temporary mock server.

## 한국어 안내

서버를 정상 종료한 뒤 원본 폴더와 백업을 별도로 풀어 둔 폴더에서 각각 실행하세요. 월드 수, 플레이어 데이터 폴더 유무, 모드와 플러그인 수를 비교할 수 있습니다. 파일 내용과 호환성은 검사하지 않으므로 별도 환경에서 복원 테스트도 진행하세요.

## Which region files take up the most space?

A backup grew overnight. Before changing retention, measure one saved copy of the world. Download the free [region-size.cjs](./region-size.cjs) and run it with Node.js 20+.

    node region-size.cjs "world/region" > before.json

Repeat on a second snapshot of the **same dimension** and save it as after.json. Compare total bytes first. If the biggest file stayed at 80 MiB while the total rose by 300 MiB, investigate the rest of the folder. A large file can be unchanged. A file dropping out of the top five may still exist.

The report counts immediate regular files matching r.X.Z.mca, sums their logical sizes and lists the five largest. It skips subfolders, links and external .mcc chunks. It cannot measure compressed archive size, prove corruption or tell you what is safe to delete. No packages or network access are required. Run the fixture with `node --test region-size.test.cjs`.

I made this free script and guide with AI assistance. I also sell [Region Delta for $5](https://buymeacoffee.com/donghwa707e/e/612371) if you prefer an offline browser comparison across all matching filenames in two folders.

## Optional tools from this project's creator

I made this checklist and inventory script with AI assistance. I also sell three offline tools for individual parts of an update. The checklist and script work without them.

- [Restore Check · $5](https://buymeacoffee.com/donghwa707e/e/611394) checks a backup ZIP against its recorded sizes and CRC32 values before extraction.
- [Jar Ledger · $5](https://buymeacoffee.com/donghwa707e/e/611398) compares JAR files by SHA-256 when counts alone look identical.
- [Tick Atlas · $5](https://buymeacoffee.com/donghwa707e/e/611809) groups English "Can't keep up!" warnings from one Java server log into time windows. Compare similar periods before and after an update. Warning counts alone cannot tell you TPS or the cause of lag.

Created with AI assistance. Unofficial project, unaffiliated with Mojang or Microsoft.
