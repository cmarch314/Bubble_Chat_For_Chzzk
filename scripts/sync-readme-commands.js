const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.resolve(__dirname, '..');
function renderReadmeCommands(readme) {
    const window = {};
    const context = vm.createContext({ window });
    for (const file of ['config.js', 'config/sound-catalog.js', 'config/cmc-catalog.js']) {
        vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file });
    }
    const list = keys => keys.sort().map(key => '`' + key + '`').join(', ');
    const sections = [
        ['#### 📺 반응형 비디오 오버레이 (Video Reactions)',
            '채팅창에 **`#명령어`** 형태로 입력하면 영상과 소리가 함께 재생됩니다. 숫자 변형 파일은 같은 명령어로 묶어 랜덤 재생하며, 물음표·느낌표는 아래 표기 그대로 입력합니다.',
            Object.keys(window.HIVE_CMC_COMMAND_GROUPS).map(key => '#' + key)],
        ['#### 😂 일반 채팅 효과음 (SFX Reactions)',
            '채팅 메시지에 아래 키워드가 포함되면 효과음이 재생됩니다. 접두사 없이 입력하며, 별칭도 모두 나열했습니다.',
            Object.keys(window.HIVE_SOUND_CONFIG)]
    ];
    for (const [heading, description, commands] of sections) {
        const start = readme.indexOf(heading);
        if (start < 0) throw new Error('Missing section: ' + heading);
        const tail = readme.slice(start + heading.length);
        const boundary = tail.search(/\n(?:### |## |# )/);
        // The video section ends at the next subsection; sound ends at the next main section.
        const nextSubsection = tail.indexOf('\n#### ');
        const offsets = [boundary, nextSubsection].filter(value => value >= 0);
        const end = offsets.length ? start + heading.length + Math.min(...offsets) : readme.length;
        readme = readme.slice(0, start) + heading + '\n' + description + '\n\n' + list(commands) + '\n' + readme.slice(end);
    }
    return readme;
}
if (require.main === module) {
    const file = path.join(root, 'README.md');
    const current = fs.readFileSync(file, 'utf8');
    const updated = renderReadmeCommands(current);
    if (process.argv.includes('--check')) {
        if (updated !== current) throw new Error('README media commands are stale; run node scripts/sync-readme-commands.js');
    } else fs.writeFileSync(file, updated, 'utf8');
}
module.exports = { renderReadmeCommands };
