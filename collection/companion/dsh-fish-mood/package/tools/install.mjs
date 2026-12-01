import { readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'

const name = 'dsh-fish-mood'
const args = process.argv.slice(2)
const guidance = '安装请在离线交付根目录运行 .\\Install-Plugin.ps1 -Name dsh-fish-mood -Profile web'

if (!args.includes('--check')) {
  console.log(guidance)
} else {
  const option = args.indexOf('--profile-dir')
  if (option >= 0 && (!args[option + 1] || args[option + 1].startsWith('--'))) {
    console.error('--profile-dir 需要 profile 的目录路径。')
    process.exitCode = 2
  } else {
    const homeDir = process.env.DSH_HOME || join(homedir(), '.dsh')
    const profileDir = resolve(option >= 0 ? args[option + 1] : process.env.DSH_PROFILE_DIR || join(homeDir, 'profiles', 'web'))
    try {
      const pkg = JSON.parse(readFileSync(join(profileDir, 'package.json'), 'utf8'))
      const listed = pkg.dsh?.profile?.bundles?.includes(name) === true
      console.log('Profile', profileDir)
      console.log('依赖', pkg.dependencies?.[name] || '未登记')
      console.log('Bundle', listed ? '已登记' : '未登记')
    } catch (error) {
      console.error('读取 profile 清单失败。', error.message)
      process.exitCode = 1
    }
  }
}
