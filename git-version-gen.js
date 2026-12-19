/**
 * git-version-gen
 *
 * Time Tracker Copyright (C) 2023-2025 Wojciech Polak
 *
 * This program is free software; you can redistribute it and/or modify it
 * under the terms of the GNU General Public License as published by the
 * Free Software Foundation; either version 3 of the License, or (at your
 * option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License along
 * with this program.  If not, see <https://www.gnu.org/licenses/>.
 */

const { execFileSync } = require('node:child_process');
const fs = require('fs');
const path = require('path');

const GV_FILE = 'src/environments/git-version';

function getGitVersion() {
    try {
        if (fs.existsSync(path.join(process.cwd(), '.git'))) {
            const [hash, commitDate] = execFileSync('git', ['log', '-1', '--format=%H%n%cI'], {
                encoding: 'utf8',
                stdio: ['ignore', 'pipe', 'ignore'],
            })
                .trim()
                .split(/\r?\n/);
            return {
                commit: hash.slice(0, 7),
                commit_date: new Date(commitDate),
            };
        } else if (fs.existsSync(`./${GV_FILE}.json`)) {
            let gv = require(`./${GV_FILE}.json`);
            return {
                commit: gv.commit,
                commit_date: gv.commit_date,
            };
        } else {
            return {
                commit: 'HEAD',
                commit_date: '',
            };
        }
    } catch (e) {
        return {
            commit: 'HEAD',
            commit_date: '',
        };
    }
}

let json = JSON.stringify(getGitVersion(), null, 4);
const ts = `/* AUTO-GENERATED FILE */

export const gitVersion = ${json};
`;

fs.writeFileSync(`${GV_FILE}.ts`, ts, 'utf-8');
fs.writeFileSync(`${GV_FILE}.json`, json, 'utf-8');
