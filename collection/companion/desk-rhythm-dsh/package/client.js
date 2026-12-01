window.__ModuleLoader__.load({
  id: 'desk-rhythm-dsh',
  factory(require) {
    const React = require('react');
    const { useState, useEffect, useRef } = React;
    const h = React.createElement;

    const NS = 'desk-rhythm';
    const STORAGE_KEY = 'dsh.desk-rhythm.v1';
    const VIEWS = ['timer', 'tasks', 'settings'];

    const ZH = {
      appName: '节律',
      tagline: '一个任务，一口水，一次起身',
      modeFocus: '专注',
      modeShort: '短休',
      modeLong: '长休',
      statusIdle: '准备开始',
      statusRunning: '进行中',
      statusPaused: '已暂停',
      startFocus: '开始专注',
      pause: '暂停',
      resume: '继续',
      skip: '跳过',
      endBreak: '结束休息',
      reset: '重置',
      backToTimer: '回到计时',
      tasksTitle: '任务',
      settingsTitle: '设置',
      round: '第 {n}/{total} 轮',
      noTask: '未选择任务',
      chooseTask: '选择任务',
      roundUnit: '轮',
      today: '今日',
      unitWater: '杯水',
      unitStand: '次起身',
      unitFocus: '个番茄',
      addTaskPlaceholder: '下一个要推进的任务…',
      add: '添加',
      emptyTasks: '还没有任务。写下一个，让每一轮专注都有去处。',
      active: '当前',
      doneSection: '已完成 {n}',
      markDone: '标记完成',
      markUndone: '标记未完成',
      deleteTask: '删除任务',
      focusLength: '专注时长',
      shortLength: '短休时长',
      longLength: '长休时长',
      longEvery: '长休间隔',
      waterAt: '喝水时点',
      waterRhythm: '喝水节奏',
      waterRhythmHint: '每完成 1 个番茄钟，起身和喝水一起提醒',
      minuteUnit: '分钟',
      roundUnitPlural: '轮',
      sound: '提示音',
      soundHint: '提醒时播放两声轻响',
      notifications: '系统通知',
      notifyHint: '窗口不在前台时也能收到提醒',
      notifyBlocked: '通知被拦截，请在浏览器的站点设置里允许',
      notifyUnsupported: '当前环境不支持系统通知',
      notifyDenied: '没有获得通知权限，可以稍后在站点设置里开启',
      preview: '预览提醒',
      resetTimer: '重置本轮',
      settingsNote: '时长改动从下一轮开始生效。',
      previewNote: '这是一次预览，不会计入今日统计。',
      waterMomentTitle: '该喝水了',
      waterMomentBody: '慢慢喝几口，别一次灌太多。放下杯子，让眼睛也歇一下。',
      waterSnooze: '5 分钟后',
      waterDone: '喝了，继续',
      standMomentTitle: '站起来，离开椅子',
      standMomentBody: '伸个腰，走两步。顺手把水杯续上。',
      standWithWaterBody: '这一轮结束了。站起来走两步，顺便把水喝了。',
      standSnooze: '3 分钟后',
      standDone: '站好了',
      standWithWaterDone: '站好了，水也喝了',
      gotIt: '知道了',
      breakEndTitle: '休息结束',
      breakEndBody: '准备好就开始下一轮。',
      breakEndHint: '休息结束，准备好就开始下一轮',
      emptyTaskHint: '先写下一个任务，再开始这一轮',
      collapse: '收起',
      expand: '展开',
      dragHint: '拖动顶部可以移动',
      tasksButton: '打开任务',
      settingsButton: '打开设置',
      collapseButton: '收起挂件',
      statWaterAria: '今日喝水 {n} 杯',
      statStandAria: '今日起身 {n} 次',
      statFocusAria: '今日完成 {n} 个番茄',
      waterBadge: '待喝水',
      standBadge: '待起身',
      on: '开',
      off: '关',
      minus: '减少',
      plus: '增加',
    };

    const EN = {
      appName: 'Rhythm',
      tagline: 'One task, one sip, one stretch',
      modeFocus: 'Focus',
      modeShort: 'Short break',
      modeLong: 'Long break',
      statusIdle: 'Ready',
      statusRunning: 'In progress',
      statusPaused: 'Paused',
      startFocus: 'Start focus',
      pause: 'Pause',
      resume: 'Resume',
      skip: 'Skip',
      endBreak: 'End break',
      reset: 'Reset',
      backToTimer: 'Back to timer',
      tasksTitle: 'Tasks',
      settingsTitle: 'Settings',
      round: 'Round {n} of {total}',
      noTask: 'No task selected',
      chooseTask: 'Choose task',
      roundUnit: 'rounds',
      today: 'Today',
      unitWater: 'glasses',
      unitStand: 'stands',
      unitFocus: 'pomodoros',
      addTaskPlaceholder: 'The next thing to move forward…',
      add: 'Add',
      emptyTasks: 'Nothing here yet. Add one task so each focus round has a destination.',
      active: 'Current',
      doneSection: 'Done {n}',
      markDone: 'Mark done',
      markUndone: 'Mark not done',
      deleteTask: 'Delete task',
      focusLength: 'Focus length',
      shortLength: 'Short break',
      longLength: 'Long break',
      longEvery: 'Long break every',
      waterAt: 'Water at',
      waterRhythm: 'Hydration rhythm',
      waterRhythmHint: 'One glass after every focus round, together with the stand-up reminder.',
      minuteUnit: 'min',
      roundUnitPlural: 'rounds',
      sound: 'Sound',
      soundHint: 'Two soft notes when a reminder arrives',
      notifications: 'System notifications',
      notifyHint: 'Get the nudge when the window is in the background',
      notifyBlocked: 'Notifications are blocked. Allow them in the site settings.',
      notifyUnsupported: 'System notifications are not available here.',
      notifyDenied: 'Notification permission was not granted. You can enable it later in site settings.',
      preview: 'Preview reminder',
      resetTimer: 'Reset this round',
      settingsNote: 'Changes take effect from the next round.',
      previewNote: 'This is a preview and is not counted in today’s stats.',
      waterMomentTitle: 'Time for water',
      waterMomentBody: 'Take a few slow sips. Set the glass down and let your eyes rest too.',
      waterSnooze: 'In 5 min',
      waterDone: 'Drank it',
      standMomentTitle: 'Stand up, leave the chair',
      standMomentBody: 'Stretch, walk a little, and refill your glass.',
      standWithWaterBody: 'This round is done. Stand, walk a little, and have some water.',
      standSnooze: 'In 3 min',
      standDone: 'I stood up',
      standWithWaterDone: 'Stood up & drank',
      gotIt: 'Got it',
      breakEndTitle: 'Break is over',
      breakEndBody: 'Start the next round whenever you are ready.',
      breakEndHint: 'Break is over — start the next round when ready',
      emptyTaskHint: 'Add a task first, then start this round',
      collapse: 'Collapse',
      expand: 'Expand',
      dragHint: 'Drag the top edge to move',
      tasksButton: 'Open tasks',
      settingsButton: 'Open settings',
      collapseButton: 'Collapse widget',
      statWaterAria: '{n} glasses of water today',
      statStandAria: '{n} stand-ups today',
      statFocusAria: '{n} pomodoros today',
      waterBadge: 'Water due',
      standBadge: 'Stand due',
      on: 'on',
      off: 'off',
      minus: 'Decrease',
      plus: 'Increase',
    };

    const ICONS = {
      tasks: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 6.5h10M9.5 12h10M9.5 17.5h10"/><path d="m3.5 6.4 1.3 1.3 2-2.2M3.5 11.9l1.3 1.3 2-2.2M3.5 17.4l1.3 1.3 2-2.2"/></svg>',
      gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.1"/><path d="M12 2.6v2.7M12 18.7v2.7M2.6 12h2.7M18.7 12h2.7M5.4 5.4l1.9 1.9M16.7 16.7l1.9 1.9M18.6 5.4l-1.9 1.9M7.3 16.7l-1.9 1.9"/></svg>',
      chevron: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
      arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
      plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
      check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4.5 12.5 5 5 10-11"/></svg>',
      close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
      drop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.4c3.3 3.8 5.3 6.4 5.3 8.9a5.3 5.3 0 0 1-10.6 0c0-2.5 2-5.1 5.3-8.9Z"/></svg>',
      stand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="4.4" r="1.9"/><path d="M12 7v6M12 9.2 8.5 6.5M12 9.2l3.5-2.7M12 13l-2.6 6.4M12 13l2.6 6.4"/></svg>',
    };

    const ART = {
      water: '<svg viewBox="0 0 140 128" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<ellipse cx="70" cy="116" rx="36" ry="5" fill="var(--dr-ink)" opacity=".07"/>' +
        '<path d="M46.5 31h47l-4.8 74.1a8.4 8.4 0 0 1-8.4 7.9H59.7a8.4 8.4 0 0 1-8.4-7.9L46.5 31Z" stroke="var(--dr-ink)" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<path d="M48.5 58h43l-3.8 46.6a8 8 0 0 1-8 7.4H60.3a8 8 0 0 1-8-7.4L48.5 58Z" fill="var(--dr-water)" opacity=".16"/>' +
        '<path d="M49 31h42" stroke="var(--dr-ink)" stroke-width="2.2" stroke-linecap="round"/>' +
        '<path class="dr-wave" d="M50.5 67.5c6.2-4.2 12.4 4.2 18.6 0s12.4 4.2 18.6 0" stroke="var(--dr-water)" stroke-width="2.3" stroke-linecap="round"/>' +
        '<circle cx="61" cy="82" r="2.1" fill="var(--dr-water)" opacity=".65"/>' +
        '<circle cx="77" cy="93" r="1.5" fill="var(--dr-water)" opacity=".5"/>' +
        '<circle cx="69" cy="78" r="1.2" fill="var(--dr-water)" opacity=".45"/>' +
        '<path d="M70 4.5c5.9 6.8 9.5 11.3 9.5 15.8a9.5 9.5 0 1 1-19 0c0-4.5 3.6-9 9.5-15.8Z" fill="var(--dr-water)"/>' +
        '<path d="M70 11.6c2.4 3 3.8 5 3.8 7" stroke="var(--dr-paper)" stroke-width="1.7" stroke-linecap="round" opacity=".8"/>' +
        '</svg>',
      stand: '<svg viewBox="0 0 140 128" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<ellipse cx="67" cy="116" rx="38" ry="5" fill="var(--dr-ink)" opacity=".07"/>' +
        '<circle cx="63" cy="35.5" r="9.2" stroke="var(--dr-ink)" stroke-width="2.8"/>' +
        '<path d="M63 47v29" stroke="var(--dr-ink)" stroke-width="3.2" stroke-linecap="round"/>' +
        '<path d="M63 53 44 34M63 53l19-19" stroke="var(--dr-stand)" stroke-width="2.8" stroke-linecap="round"/>' +
        '<path d="M63 76 51 111M63 76l12 35" stroke="var(--dr-ink)" stroke-width="3.2" stroke-linecap="round"/>' +
        '<path d="M44 113h17M66 113h17" stroke="var(--dr-ink)" stroke-width="2.6" stroke-linecap="round" opacity=".55"/>' +
        '<path d="M94 82c8.6-6.8 13.3-17.2 11.8-28.4" stroke="var(--dr-stand)" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="3 8"/>' +
        '<path d="M105 96v21M105 104h17M122 88v29M101 96h21" stroke="var(--dr-ink)" stroke-width="2.4" stroke-linecap="round" opacity=".42"/>' +
        '<path class="dr-breathe" d="M63 61c3.6 3.2 5.4 6.3 5.4 9.2a5.4 5.4 0 1 1-10.8 0c0-2.9 1.8-6 5.4-9.2Z" fill="var(--dr-stand)" opacity=".14"/>' +
        '</svg>',
    };

    const CSS = `
      .dr-root {
        --dr-ink: var(--dsw-alias-label-primary, #1d2420);
        --dr-muted: var(--dsw-alias-label-secondary, #69736d);
        --dr-line: var(--dsw-alias-border-l1, rgba(20, 28, 24, .12));
        --dr-line-strong: var(--dsw-alias-border-l2, rgba(20, 28, 24, .22));
        --dr-paper: var(--dsw-alias-bg-layer-1, #fdfbf7);
        --dr-paper-2: var(--dsw-alias-bg-layer-2, #f4efe6);
        --dr-focus: var(--dsw-alias-brand-primary, #3d6f60);
        --dr-water: var(--dsw-alias-state-success-primary, #2f7f79);
        --dr-stand: var(--dsw-alias-state-warn-primary, #b07a24);
        --dr-accent: var(--dr-focus);
        --dr-mono: "SF Mono", "JetBrains Mono", "Menlo", Consolas, monospace;
        --dr-serif: "Iowan Old Style", "Palatino Linotype", "Songti SC", "Noto Serif CJK SC", Georgia, serif;
        position: fixed;
        right: 22px;
        bottom: 148px;
        z-index: 70;
        width: min(344px, calc(100vw - 24px));
        pointer-events: none;
        color: var(--dr-ink);
        font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Avenir Next", "Segoe UI", sans-serif;
        -webkit-font-smoothing: antialiased;
        text-align: left;
      }
      .dr-root *, .dr-root *::before, .dr-root *::after { box-sizing: border-box; }
      .dr-root[data-free="1"] { right: auto; bottom: auto; }
      .dr-root--pill { width: 116px; }
      .dr-ico { display: inline-grid; place-items: center; }
      .dr-card {
        pointer-events: auto;
        position: relative;
        overflow: hidden;
        border: 0;
        border-radius: 26px;
        background: var(--dr-paper);
        background: color-mix(in srgb, var(--dr-paper) 82%, transparent);
        background-image:
          radial-gradient(130% 85% at 100% 0%, color-mix(in srgb, var(--dr-focus) 10%, transparent) 0%, transparent 58%),
          linear-gradient(165deg, color-mix(in srgb, var(--dr-paper) 72%, transparent) 18%, color-mix(in srgb, var(--dr-paper-2) 64%, transparent) 100%);
        -webkit-backdrop-filter: blur(30px) saturate(180%);
        backdrop-filter: blur(30px) saturate(180%);
        box-shadow: inset 0 1px 0 color-mix(in srgb, #fff 32%, transparent);
        animation: dr-rise .5s cubic-bezier(.2, .8, .2, 1) both;
      }
      .dr-card[data-mode="focus"] { --dr-accent: var(--dr-focus); }
      .dr-card[data-mode="short"] { --dr-accent: var(--dr-water); }
      .dr-card[data-mode="long"] { --dr-accent: var(--dr-stand); }
      .dr-head {
        position: relative;
        z-index: 2;
        display: flex;
        align-items: center;
        gap: 9px;
        padding: 12px 10px 8px 15px;
        cursor: grab;
        touch-action: none;
        user-select: none;
      }
      .dr-root[data-dragging="1"] .dr-head, .dr-root[data-dragging="1"] .dr-pill { cursor: grabbing; }
      .dr-mark { width: 24px; height: 24px; flex: 0 0 24px; color: var(--dr-focus); }
      .dr-mark svg { display: block; width: 100%; height: 100%; }
      .dr-brand { min-width: 0; display: flex; flex-direction: column; gap: 1px; }
      .dr-name {
        font-family: var(--dr-serif);
        font-size: 15px;
        font-weight: 600;
        letter-spacing: .12em;
        line-height: 1.1;
        color: var(--dr-ink);
      }
      .dr-sub {
        font-size: 9.5px;
        line-height: 1.2;
        letter-spacing: .035em;
        color: var(--dr-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-width: 180px;
      }
      .dr-head-actions { margin-left: auto; display: flex; align-items: center; gap: 1px; flex: 0 0 auto; }
      .dr-ibtn {
        display: inline-grid;
        place-items: center;
        width: 27px;
        height: 27px;
        padding: 0;
        border: 0;
        border-radius: 9px;
        background: transparent;
        color: var(--dr-muted);
        cursor: pointer;
        transition: background .16s ease, color .16s ease, transform .16s ease;
      }
      .dr-ibtn:hover { background: var(--dr-paper-2); color: var(--dr-ink); }
      .dr-ibtn:active { transform: scale(.94); }
      .dr-ibtn[data-on="1"] { color: var(--dr-accent); background: color-mix(in srgb, var(--dr-accent) 10%, transparent); }
      .dr-ibtn svg { width: 16px; height: 16px; }
      .dr-root button, .dr-root input { font-family: inherit; }
      .dr-root button:focus-visible, .dr-root input:focus-visible {
        outline: 2px solid var(--dr-accent);
        outline-offset: 2px;
      }
      .dr-view { position: relative; z-index: 1; padding: 0 16px 13px; animation: dr-view-in .26s ease both; }
      .dr-ring-wrap { position: relative; width: 186px; height: 186px; margin: 1px auto 0; }
      .dr-ring-svg { display: block; width: 100%; height: 100%; transform: rotate(-90deg); overflow: visible; }
      .dr-ring-ticks { fill: none; stroke: var(--dr-line-strong); stroke-width: 3; stroke-dasharray: 1 21.2; opacity: .5; }
      .dr-ring-track { fill: none; stroke: var(--dr-line); stroke-width: 5; opacity: .55; }
      .dr-ring-progress {
        fill: none;
        stroke: var(--dr-accent);
        stroke-width: 5;
        stroke-linecap: round;
        transition: stroke-dashoffset .7s linear, stroke .35s ease;
      }
      .dr-face { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; padding-top: 2px; }
      .dr-time {
        font-family: var(--dr-mono);
        font-size: 39px;
        font-weight: 600;
        line-height: 1;
        letter-spacing: -.055em;
        font-variant-numeric: tabular-nums;
        color: var(--dr-ink);
      }
      .dr-time-sep { opacity: .45; }
      .dr-mode {
        display: flex;
        align-items: center;
        gap: 5px;
        font-size: 10px;
        font-weight: 600;
        letter-spacing: .18em;
        text-transform: uppercase;
        color: var(--dr-muted);
      }
      .dr-mode-dot { width: 5px; height: 5px; border-radius: 50%; background: var(--dr-accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--dr-accent) 14%, transparent); }
      .dr-status { font-size: 9.5px; letter-spacing: .08em; color: var(--dr-muted); opacity: .85; }
      .dr-cycles { display: flex; align-items: center; justify-content: center; gap: 7px; margin: 7px 0 10px; }
      .dr-dots { display: flex; align-items: center; gap: 5px; }
      .dr-dot { width: 6px; height: 6px; border-radius: 50%; border: 1px solid var(--dr-line-strong); background: transparent; transition: background .3s ease, border-color .3s ease; }
      .dr-dot[data-on="1"] { background: var(--dr-accent); border-color: var(--dr-accent); }
      .dr-round { font-size: 10px; letter-spacing: .04em; color: var(--dr-muted); font-variant-numeric: tabular-nums; }
      .dr-task {
        display: flex;
        align-items: center;
        gap: 8px;
        width: 100%;
        margin: 0 0 9px;
        padding: 9px 10px;
        border: 1px solid var(--dr-line);
        border-radius: 13px;
        background: var(--dr-paper-2);
        color: var(--dr-ink);
        text-align: left;
        cursor: pointer;
        transition: border-color .18s ease, transform .18s ease, background .18s ease;
      }
      .dr-task:hover { border-color: var(--dr-line-strong); transform: translateY(-1px); }
      .dr-task-dot { width: 7px; height: 7px; flex: 0 0 7px; border-radius: 50%; background: var(--dr-accent); }
      .dr-task-title { min-width: 0; flex: 1; font-size: 12.5px; font-weight: 550; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .dr-task-title[data-empty="1"] { color: var(--dr-muted); font-weight: 450; }
      .dr-task-count { font-family: var(--dr-mono); font-size: 10px; color: var(--dr-muted); white-space: nowrap; }
      .dr-task-chev { display: grid; place-items: center; width: 14px; height: 14px; color: var(--dr-muted); opacity: .7; }
      .dr-task-chev svg { width: 14px; height: 14px; transform: rotate(-90deg); }
      .dr-hint { margin: 0 2px 9px; font-size: 10px; line-height: 1.5; color: var(--dr-muted); }
      .dr-actions { display: flex; gap: 7px; }
      .dr-primary {
        flex: 1;
        min-width: 0;
        height: 38px;
        padding: 0 14px;
        border: 1px solid transparent;
        border-radius: 12px;
        background: var(--dr-accent);
        color: var(--dsw-alias-bg-base, #fff);
        font-size: 12.5px;
        font-weight: 650;
        letter-spacing: .02em;
        cursor: pointer;
        box-shadow: 0 8px 18px -10px var(--dr-accent), inset 0 1px 0 rgba(255, 255, 255, .14);
        transition: transform .16s ease, filter .16s ease;
      }
      .dr-primary:hover { filter: brightness(1.05); }
      .dr-primary:active { transform: scale(.985); }
      .dr-ghost {
        height: 38px;
        padding: 0 13px;
        border: 1px solid var(--dr-line);
        border-radius: 12px;
        background: transparent;
        color: var(--dr-ink);
        font-size: 11.5px;
        font-weight: 550;
        cursor: pointer;
        transition: background .16s ease, border-color .16s ease, transform .16s ease;
      }
      .dr-ghost:hover { background: var(--dr-paper-2); border-color: var(--dr-line-strong); }
      .dr-ghost:active { transform: scale(.97); }
      .dr-ghost:disabled { opacity: .4; cursor: default; transform: none; }
      .dr-stats {
        position: relative;
        z-index: 1;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        padding: 9px 16px 11px;
        border-top: 1px dashed var(--dr-line);
        font-size: 9.5px;
        letter-spacing: .03em;
        color: var(--dr-muted);
      }
      .dr-stat { display: inline-flex; align-items: baseline; gap: 3px; white-space: nowrap; }
      .dr-stat b { font-family: var(--dr-mono); font-size: 11.5px; font-weight: 600; color: var(--dr-ink); font-variant-numeric: tabular-nums; }
      .dr-view-head { display: flex; align-items: center; gap: 6px; padding: 1px 0 9px; }
      .dr-back { display: grid; place-items: center; width: 25px; height: 25px; margin-left: -5px; padding: 0; border: 0; border-radius: 8px; background: transparent; color: var(--dr-muted); cursor: pointer; }
      .dr-back:hover { background: var(--dr-paper-2); color: var(--dr-ink); }
      .dr-back svg { width: 15px; height: 15px; }
      .dr-view-title { font-family: var(--dr-serif); font-size: 14px; font-weight: 600; letter-spacing: .06em; }
      .dr-view-count { margin-left: auto; font-family: var(--dr-mono); font-size: 10px; color: var(--dr-muted); }
      .dr-add { display: flex; gap: 6px; margin: 0 0 8px; }
      .dr-input {
        flex: 1;
        min-width: 0;
        height: 34px;
        padding: 0 10px;
        border: 1px solid var(--dr-line);
        border-radius: 10px;
        background: transparent;
        color: var(--dr-ink);
        font: inherit;
        font-size: 11.5px;
        outline: none;
      }
      .dr-input::placeholder { color: var(--dr-muted); opacity: .8; }
      .dr-input:focus { border-color: var(--dr-accent); }
      .dr-add-btn { display: grid; place-items: center; width: 34px; height: 34px; flex: 0 0 34px; padding: 0; border: 1px solid var(--dr-line); border-radius: 10px; background: transparent; color: var(--dr-ink); cursor: pointer; }
      .dr-add-btn:hover:not(:disabled) { border-color: var(--dr-accent); color: var(--dr-accent); }
      .dr-add-btn:disabled { opacity: .35; cursor: default; }
      .dr-add-btn svg { width: 15px; height: 15px; }
      .dr-list { max-height: 230px; overflow-y: auto; overflow-x: hidden; margin: 0 -5px; padding: 0 5px; }
      .dr-list::-webkit-scrollbar { width: 5px; }
      .dr-list::-webkit-scrollbar-thumb { background: var(--dr-line-strong); border-radius: 3px; }
      .dr-empty { padding: 15px 6px 18px; font-size: 11px; line-height: 1.65; color: var(--dr-muted); text-align: center; }
      .dr-row {
        display: flex;
        align-items: center;
        gap: 4px;
        min-height: 36px;
        cursor: pointer;
        padding: 2px 3px;
        border-radius: 10px;
        border-bottom: 1px solid transparent;
      }
      .dr-row + .dr-row { border-top: 1px solid color-mix(in srgb, var(--dr-line) 65%, transparent); }
      .dr-row[data-active="1"] { background: var(--dr-paper-2); background: color-mix(in srgb, var(--dr-accent) 9%, transparent); }
      .dr-row-main { display: flex; align-items: center; gap: 8px; flex: 1; min-width: 0; padding: 7px 3px; border: 0; background: transparent; color: var(--dr-ink); text-align: left; cursor: pointer; }
      .dr-row-main:disabled { cursor: default; }
      .dr-row-dot { width: 7px; height: 7px; flex: 0 0 7px; border-radius: 50%; border: 1px solid var(--dr-line-strong); }
      .dr-row[data-active="1"] .dr-row-dot { background: var(--dr-accent); border-color: var(--dr-accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--dr-accent) 13%, transparent); }
      .dr-row-title { min-width: 0; flex: 1; font-size: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .dr-row[data-done="1"] .dr-row-title { text-decoration: line-through; color: var(--dr-muted); }
      .dr-row[data-done="1"] { opacity: .58; cursor: default; }
      .dr-row-count { font-family: var(--dr-mono); font-size: 9.5px; color: var(--dr-muted); white-space: nowrap; }
      .dr-row-btn { display: grid; place-items: center; width: 24px; height: 24px; flex: 0 0 24px; padding: 0; border: 0; border-radius: 7px; background: transparent; color: var(--dr-muted); cursor: pointer; opacity: .55; transition: opacity .15s ease, background .15s ease, color .15s ease; }
      .dr-row:hover .dr-row-btn, .dr-row-btn:focus-visible { opacity: 1; }
      .dr-row-btn:hover { background: var(--dr-paper-2); color: var(--dr-ink); }
      .dr-row-btn svg { width: 13px; height: 13px; }
      .dr-row[data-done="1"] .dr-row-btn[data-check="1"] { color: var(--dr-accent); opacity: 1; }
      .dr-divider { display: flex; align-items: center; gap: 8px; padding: 10px 4px 4px; font-size: 9.5px; letter-spacing: .06em; color: var(--dr-muted); }
      .dr-divider::after { content: ""; flex: 1; height: 1px; background: var(--dr-line); }
      .dr-view-foot { display: flex; justify-content: flex-end; padding-top: 9px; }
      .dr-view-foot .dr-ghost { height: 30px; font-size: 10.5px; }
      .dr-set-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 7px 0; }
      .dr-set-row + .dr-set-row { border-top: 1px solid color-mix(in srgb, var(--dr-line) 60%, transparent); }
      .dr-set-label { display: block; font-size: 11.5px; font-weight: 500; color: var(--dr-ink); }
      .dr-set-hint { display: block; margin-top: 2px; font-size: 9px; line-height: 1.35; color: var(--dr-muted); max-width: 172px; }
      .dr-stepper { display: inline-flex; align-items: center; flex: 0 0 auto; border: 1px solid var(--dr-line); border-radius: 10px; overflow: hidden; }
      .dr-step { display: grid; place-items: center; width: 25px; height: 27px; padding: 0; border: 0; background: transparent; color: var(--dr-ink); font-size: 15px; line-height: 1; cursor: pointer; }
      .dr-step:hover:not(:disabled) { background: var(--dr-paper-2); }
      .dr-step:disabled { opacity: .28; cursor: default; }
      .dr-step-val { min-width: 58px; padding: 0 2px; text-align: center; font-family: var(--dr-mono); font-size: 10.5px; font-variant-numeric: tabular-nums; color: var(--dr-ink); white-space: nowrap; }
      .dr-toggle { position: relative; width: 38px; height: 22px; flex: 0 0 38px; padding: 0; border: 1px solid var(--dr-line); border-radius: 999px; background: var(--dr-paper-2); cursor: pointer; transition: background .2s ease, border-color .2s ease; }
      .dr-toggle::after { content: ""; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 50%; background: var(--dr-paper); box-shadow: 0 1px 3px rgba(0, 0, 0, .22); transition: transform .2s cubic-bezier(.2, .8, .2, 1); }
      .dr-toggle[data-on="1"] { background: var(--dr-accent); border-color: var(--dr-accent); }
      .dr-toggle[data-on="1"]::after { transform: translateX(16px); }
      .dr-toggle:disabled { opacity: .45; cursor: default; }
      .dr-sr { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
      .dr-note { margin: 7px 0 0; font-size: 9.5px; line-height: 1.5; color: var(--dr-muted); }
      .dr-note--center { text-align: center; }
      .dr-settings-actions { display: flex; gap: 6px; padding-top: 11px; }
      .dr-settings-actions .dr-ghost { flex: 1; height: 32px; padding: 0 8px; font-size: 10.5px; }
      .dr-moment {
        position: absolute;
        inset: 0;
        z-index: 6;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 24px 22px 20px;
        border-radius: inherit;
        background: var(--dr-paper);
        background-image:
          radial-gradient(95% 65% at 50% 0%, color-mix(in srgb, var(--dr-accent) 13%, transparent) 0%, transparent 70%),
          linear-gradient(170deg, var(--dr-paper) 25%, var(--dr-paper-2) 100%);
        animation: dr-moment-in .32s cubic-bezier(.2, .8, .2, 1) both;
      }
      .dr-card[data-moment="1"] .dr-head,
      .dr-card[data-moment="1"] .dr-view,
      .dr-card[data-moment="1"] .dr-stats { visibility: hidden; }
      .dr-moment[data-kind="water"] { --dr-accent: var(--dr-water); }
      .dr-moment[data-kind="stand"] { --dr-accent: var(--dr-stand); }
      .dr-moment::before {
        content: "";
        position: absolute;
        inset: 0;
        pointer-events: none;
        background-image: repeating-linear-gradient(115deg, currentColor 0 1px, transparent 1px 7px);
        opacity: .028;
      }
      .dr-moment-time { position: absolute; top: 14px; left: 16px; font-family: var(--dr-mono); font-size: 11px; color: var(--dr-muted); font-variant-numeric: tabular-nums; }
      .dr-art { width: 138px; height: 126px; margin-bottom: 2px; position: relative; z-index: 1; }
      .dr-art svg { display: block; width: 100%; height: 100%; }
      .dr-wave { animation: dr-wave 4.6s ease-in-out infinite; }
      .dr-breathe { animation: dr-breathe 3.4s ease-in-out infinite; transform-origin: 63px 70px; }
      .dr-moment-title { position: relative; z-index: 1; margin: 0; font-family: var(--dr-serif); font-size: 20px; font-weight: 600; letter-spacing: .03em; line-height: 1.25; color: var(--dr-ink); text-align: center; }
      .dr-moment-body { position: relative; z-index: 1; max-width: 244px; margin: 8px 0 17px; font-size: 11.5px; line-height: 1.65; color: var(--dr-muted); text-align: center; }
      .dr-moment-actions { position: relative; z-index: 1; display: flex; gap: 7px; width: 100%; }
      .dr-moment-actions .dr-primary { flex: 1.25; }
      .dr-moment-actions .dr-ghost { flex: .85; padding: 0 8px; font-size: 10.5px; }
      .dr-pill {
        pointer-events: auto;
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 7px;
        width: 116px;
        height: 40px;
        padding: 0 14px 0 12px;
        border: 0;
        border-radius: 20px;
        background: color-mix(in srgb, var(--dr-paper) 74%, transparent);
        color: var(--dr-ink);
        -webkit-backdrop-filter: blur(24px) saturate(170%);
        backdrop-filter: blur(24px) saturate(170%);
        box-shadow: inset 0 1px 0 color-mix(in srgb, #fff 38%, transparent);
        cursor: grab;
        touch-action: none;
        user-select: none;
        animation: dr-rise .35s ease both;
      }
      .dr-pill::before {
        content: "";
        width: 6px;
        height: 6px;
        flex: 0 0 6px;
        border-radius: 50%;
        background: var(--dr-accent);
        box-shadow: 0 0 8px color-mix(in srgb, var(--dr-accent) 55%, transparent);
      }
      .dr-pill:active { cursor: grabbing; }
      .dr-pill[data-mode="focus"] { --dr-accent: var(--dr-focus); }
      .dr-pill[data-mode="short"] { --dr-accent: var(--dr-water); }
      .dr-pill[data-mode="long"] { --dr-accent: var(--dr-stand); }
      .dr-pill-ring { display: none; }
      .dr-pill-track { display: none; }
      .dr-pill-progress { display: none; }
      .dr-pill-time { position: relative; font-family: var(--dr-mono); font-size: 13px; font-weight: 600; letter-spacing: -.04em; font-variant-numeric: tabular-nums; }
      .dr-pill-badge {
        position: absolute;
        top: -5px;
        right: -5px;
        display: grid;
        place-items: center;
        width: 20px;
        height: 20px;
        border-radius: 50%;
        border: 2px solid var(--dr-paper);
        background: var(--dr-water);
        color: var(--dr-paper);
        animation: dr-pulse 2.2s ease-in-out infinite;
      }
      .dr-pill-badge[data-kind="stand"] { background: var(--dr-stand); }
      .dr-pill-badge svg { width: 12px; height: 12px; }
      @keyframes dr-rise { from { opacity: 0; transform: translateY(10px) scale(.985); } to { opacity: 1; transform: none; } }
      @keyframes dr-view-in { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
      @keyframes dr-moment-in { from { opacity: 0; transform: scale(.985); } to { opacity: 1; transform: none; } }
      @keyframes dr-wave { 0%, 100% { transform: translateX(-2px); } 50% { transform: translateX(2px); } }
      @keyframes dr-breathe { 0%, 100% { transform: translateY(0) scaleY(1); } 50% { transform: translateY(-3px) scaleY(1.04); } }
      @keyframes dr-pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.09); } }
      @media (max-width: 560px) {
        .dr-root { right: 12px; bottom: 148px; }
        .dr-ring-wrap { width: 168px; height: 168px; }
        .dr-time { font-size: 35px; }
      }
      @media (max-width: 400px) {
        .dr-sub { display: none; }
      }
      @media (max-height: 620px) {
        .dr-root { bottom: auto; top: 12px; }
      }
      @media (prefers-reduced-motion: reduce) {
        .dr-card, .dr-view, .dr-moment, .dr-pill, .dr-wave, .dr-breathe, .dr-pill-badge { animation: none !important; }
        .dr-ring-progress, .dr-pill-progress, .dr-dot, .dr-toggle, .dr-toggle::after { transition: none !important; }
      }
    `;

    const DEFAULTS = {
      focusMin: 25,
      shortMin: 5,
      longMin: 15,
      cycles: 4,
      waterAt: 12,
      sound: true,
      notify: false,
    };

    function clamp(value, min, max) {
      return Math.min(max, Math.max(min, value));
    }

    function pad2(value) {
      return String(value).padStart(2, '0');
    }

    function formatDuration(ms) {
      const total = Math.max(0, Math.ceil((Number(ms) || 0) / 1000));
      return pad2(Math.floor(total / 60)) + ':' + pad2(total % 60);
    }

    function dayKey(date) {
      return date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate());
    }

    function uid() {
      return 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    }

    function finiteNumber(value, fallback) {
      const number = Number(value);
      return Number.isFinite(number) ? number : fallback;
    }

    function sanitizeSettings(raw) {
      const input = raw && typeof raw === 'object' ? raw : {};
      const focusMin = clamp(Math.round(finiteNumber(input.focusMin, DEFAULTS.focusMin) / 5) * 5, 5, 90);
      const waterMax = Math.max(1, focusMin - 1);
      return {
        focusMin,
        shortMin: clamp(Math.round(finiteNumber(input.shortMin, DEFAULTS.shortMin)), 1, 30),
        longMin: clamp(Math.round(finiteNumber(input.longMin, DEFAULTS.longMin) / 5) * 5, 5, 60),
        cycles: clamp(Math.round(finiteNumber(input.cycles, DEFAULTS.cycles)), 2, 8),
        waterAt: clamp(Math.round(finiteNumber(input.waterAt, Math.min(DEFAULTS.waterAt, waterMax))), 1, waterMax),
        sound: input.sound !== false,
        notify: input.notify === true,
      };
    }

    function durationFor(mode, settings) {
      if (mode === 'short') return settings.shortMin * 60000;
      if (mode === 'long') return settings.longMin * 60000;
      return settings.focusMin * 60000;
    }

    function createDefaults() {
      const settings = sanitizeSettings(DEFAULTS);
      const duration = durationFor('focus', settings);
      return {
        v: 1,
        tasks: [],
        activeTaskId: null,
        settings,
        timer: {
          mode: 'focus',
          status: 'idle',
          durationMs: duration,
          remainingMs: duration,
          endsAt: null,
          waterDueAt: null,
          waterRemainMs: null,
          waterDone: false,
          standDone: false,
          standSnoozeUntil: null,
          cycle: 0,
          moment: null,
          taskId: null,
          hint: null,
        },
        stats: { date: dayKey(new Date()), water: 0, stand: 0, focus: 0 },
        ui: { collapsed: false, view: 'timer', pos: null },
      };
    }

    function normalizeMoment(raw) {
      if (!raw || typeof raw !== 'object') return null;
      if (raw.kind !== 'water' && raw.kind !== 'stand') return null;
      return {
        kind: raw.kind,
        waterToo: raw.kind === 'stand' ? raw.waterToo === true : false,
        preview: raw.preview === true,
      };
    }

    function loadState() {
      const base = createDefaults();
      let raw = null;
      try {
        raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || 'null');
      } catch (error) {
        raw = null;
      }
      if (!raw || typeof raw !== 'object' || raw.v !== 1) return base;

      const settings = sanitizeSettings({ ...base.settings, ...(raw.settings || {}) });
      if (typeof window.Notification === 'undefined' || window.Notification.permission !== 'granted') {
        settings.notify = false;
      }
      const tasks = Array.isArray(raw.tasks)
        ? raw.tasks
            .filter((task) => task && typeof task === 'object' && typeof task.title === 'string')
            .slice(0, 200)
            .map((task) => ({
              id: typeof task.id === 'string' && task.id ? task.id : uid(),
              title: task.title.trim().slice(0, 120),
              done: task.done === true,
              tomatoes: Math.max(0, Math.round(finiteNumber(task.tomatoes, 0))),
              createdAt: finiteNumber(task.createdAt, Date.now()),
            }))
            .filter((task) => task.title.length > 0)
        : [];

      let activeTaskId = typeof raw.activeTaskId === 'string' ? raw.activeTaskId : null;
      if (!tasks.some((task) => task.id === activeTaskId && !task.done)) {
        const next = tasks.find((task) => !task.done);
        activeTaskId = next ? next.id : null;
      }

      const savedTimer = raw.timer && typeof raw.timer === 'object' ? raw.timer : {};
      const timer = {
        ...base.timer,
        mode: ['focus', 'short', 'long'].includes(savedTimer.mode) ? savedTimer.mode : 'focus',
        status: ['idle', 'running', 'paused'].includes(savedTimer.status) ? savedTimer.status : 'idle',
        durationMs: Math.max(1000, finiteNumber(savedTimer.durationMs, base.timer.durationMs)),
        remainingMs: Math.max(0, finiteNumber(savedTimer.remainingMs, base.timer.remainingMs)),
        endsAt: Number.isFinite(Number(savedTimer.endsAt)) ? Number(savedTimer.endsAt) : null,
        waterDueAt: Number.isFinite(Number(savedTimer.waterDueAt)) ? Number(savedTimer.waterDueAt) : null,
        waterRemainMs: Number.isFinite(Number(savedTimer.waterRemainMs)) ? Number(savedTimer.waterRemainMs) : null,
        waterDone: savedTimer.waterDone === true,
        standDone: savedTimer.standDone === true,
        standSnoozeUntil: Number.isFinite(Number(savedTimer.standSnoozeUntil)) ? Number(savedTimer.standSnoozeUntil) : null,
        cycle: clamp(Math.round(finiteNumber(savedTimer.cycle, 0)), 0, 8),
        moment: normalizeMoment(savedTimer.moment),
        taskId: typeof savedTimer.taskId === 'string' ? savedTimer.taskId : null,
        hint: savedTimer.hint === 'breakEnd' ? 'breakEnd' : null,
      };

      const now = Date.now();
      if (timer.status === 'running') {
        if (timer.endsAt === null || timer.endsAt <= now) {
          const duration = durationFor('focus', settings);
          timer.mode = 'focus';
          timer.status = 'idle';
          timer.durationMs = duration;
          timer.remainingMs = duration;
          timer.endsAt = null;
          timer.waterDueAt = null;
          timer.waterRemainMs = null;
          timer.waterDone = false;
          timer.standDone = false;
          timer.standSnoozeUntil = null;
          timer.moment = null;
          timer.hint = null;
          timer.taskId = null;
        }
      } else if (timer.status === 'paused') {
        if (timer.remainingMs <= 0) {
          const duration = durationFor('focus', settings);
          timer.mode = 'focus';
          timer.status = 'idle';
          timer.durationMs = duration;
          timer.remainingMs = duration;
          timer.endsAt = null;
          timer.waterDueAt = null;
          timer.waterRemainMs = null;
          timer.waterDone = false;
          timer.standDone = false;
          timer.standSnoozeUntil = null;
          timer.moment = null;
          timer.taskId = null;
          timer.hint = null;
        }
      } else {
        if (timer.mode !== 'focus') timer.mode = 'focus';
        timer.durationMs = durationFor(timer.mode, settings);
        timer.remainingMs = timer.durationMs;
        timer.endsAt = null;
        timer.waterDueAt = null;
        timer.waterRemainMs = null;
        timer.waterDone = false;
        timer.standDone = false;
        timer.standSnoozeUntil = null;
        timer.moment = null;
        timer.taskId = null;
      }

      const savedStats = raw.stats && typeof raw.stats === 'object' ? raw.stats : {};
      const stats = {
        date: typeof savedStats.date === 'string' ? savedStats.date : dayKey(new Date()),
        water: Math.max(0, Math.round(finiteNumber(savedStats.water, 0))),
        stand: Math.max(0, Math.round(finiteNumber(savedStats.stand, 0))),
        focus: Math.max(0, Math.round(finiteNumber(savedStats.focus, 0))),
      };
      if (stats.date !== dayKey(new Date())) {
        stats.date = dayKey(new Date());
        stats.water = 0;
        stats.stand = 0;
        stats.focus = 0;
      }

      const savedUi = raw.ui && typeof raw.ui === 'object' ? raw.ui : {};
      const rawPos = savedUi.pos;
      const viewportWidth = window.innerWidth || 1024;
      const viewportHeight = window.innerHeight || 768;
      const pos = rawPos && Number.isFinite(Number(rawPos.x)) && Number.isFinite(Number(rawPos.y))
        ? {
            x: clamp(Number(rawPos.x), -320 + 88, viewportWidth - 88),
            y: clamp(Number(rawPos.y), 0, viewportHeight - 56),
          }
        : null;

      return {
        v: 1,
        tasks,
        activeTaskId,
        settings,
        timer,
        stats,
        ui: {
          collapsed: savedUi.collapsed === true,
          view: VIEWS.includes(savedUi.view) ? savedUi.view : 'timer',
          pos,
        },
      };
    }

    function saveState(state) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (error) {
        /* A full or unavailable store must not break the timer. */
      }
    }

    function creditTask(tasks, taskId) {
      if (!taskId) return tasks;
      return tasks.map((task) => task.id === taskId ? { ...task, tomatoes: task.tomatoes + 1 } : task);
    }

    function bumpStats(state, key) {
      const today = dayKey(new Date());
      const stats = state.stats && state.stats.date === today
        ? state.stats
        : { date: today, water: 0, stand: 0, focus: 0 };
      return { ...state, stats: { ...stats, [key]: (stats[key] || 0) + 1 } };
    }

    function startFocus(state, at) {
      const settings = state.settings;
      const duration = durationFor('focus', settings);
      return {
        ...state,
        timer: {
          ...state.timer,
          mode: 'focus',
          status: 'running',
          durationMs: duration,
          remainingMs: duration,
          endsAt: at + duration,
          waterDueAt: null,
          waterRemainMs: null,
          waterDone: false,
          standDone: false,
          standSnoozeUntil: null,
          moment: null,
          taskId: state.activeTaskId,
          hint: null,
        },
      };
    }

    function pauseTimer(state, at) {
      const timer = state.timer;
      if (timer.status !== 'running' || timer.endsAt === null) return state;
      const remaining = Math.max(0, timer.endsAt - at);
      return {
        ...state,
        timer: {
          ...timer,
          status: 'paused',
          remainingMs: remaining,
          endsAt: null,
          waterRemainMs: null,
          waterDueAt: null,
        },
      };
    }

    function resumeTimer(state, at) {
      const timer = state.timer;
      if (timer.status !== 'paused') return state;
      const remaining = Math.max(1000, timer.remainingMs);
      return {
        ...state,
        timer: {
          ...timer,
          status: 'running',
          remainingMs: remaining,
          endsAt: at + remaining,
          waterDueAt: null,
          waterRemainMs: null,
        },
      };
    }

    function startBreak(state, at, mode) {
      const duration = durationFor(mode, state.settings);
      return {
        ...state,
        timer: {
          ...state.timer,
          mode,
          status: 'running',
          durationMs: duration,
          remainingMs: duration,
          endsAt: at + duration,
          waterDueAt: null,
          waterRemainMs: null,
          waterDone: false,
          standDone: false,
          standSnoozeUntil: null,
          moment: null,
          hint: null,
          taskId: null,
        },
      };
    }

    function completeFocus(state, at) {
      const settings = state.settings;
      const cycle = clamp(state.timer.cycle + 1, 1, settings.cycles);
      const long = cycle >= settings.cycles;
      const mode = long ? 'long' : 'short';
      const duration = durationFor(mode, settings);
      const waterToo = true;
      let next = bumpStats(state, 'focus');
      next = {
        ...next,
        tasks: creditTask(next.tasks, state.timer.taskId),
        timer: {
          ...next.timer,
          mode,
          status: 'running',
          durationMs: duration,
          remainingMs: duration,
          endsAt: at + duration,
          waterDueAt: null,
          waterRemainMs: null,
          waterDone: false,
          standDone: false,
          standSnoozeUntil: null,
          cycle,
          moment: { kind: 'stand', waterToo, preview: false },
          hint: null,
        },
      };
      return {
        next,
        events: [{ kind: 'stand', waterToo }],
      };
    }

    function completeBreak(state) {
      const settings = state.settings;
      const wasLong = state.timer.mode === 'long';
      const duration = durationFor('focus', settings);
      return {
        next: {
          ...state,
          timer: {
            ...state.timer,
            mode: 'focus',
            status: 'idle',
            durationMs: duration,
            remainingMs: duration,
            endsAt: null,
            waterDueAt: null,
            waterRemainMs: null,
            waterDone: false,
            standDone: false,
            standSnoozeUntil: null,
            cycle: wasLong ? 0 : clamp(state.timer.cycle, 0, settings.cycles),
            moment: null,
            taskId: null,
            hint: 'breakEnd',
          },
        },
        events: [{ kind: 'breakEnd' }],
      };
    }

    function skipTimer(state, at) {
      if (state.timer.mode === 'focus') {
        return startBreak(state, at, 'short');
      }
      const result = completeBreak(state);
      return { ...result.next, timer: { ...result.next.timer, hint: null } };
    }

    function resetTimer(state) {
      const duration = durationFor('focus', state.settings);
      return {
        ...state,
        timer: {
          ...state.timer,
          mode: 'focus',
          status: 'idle',
          durationMs: duration,
          remainingMs: duration,
          endsAt: null,
          waterDueAt: null,
          waterRemainMs: null,
          waterDone: false,
          standDone: false,
          standSnoozeUntil: null,
          cycle: 0,
          moment: null,
          taskId: null,
          hint: null,
        },
      };
    }

    function advance(state, now) {
      const timer = state.timer;
      if (timer.status !== 'running' || timer.endsAt === null) {
        return { next: state, events: [] };
      }
      if (timer.mode === 'focus') {
        if (now >= timer.endsAt) return completeFocus(state, now);
        return { next: state, events: [] };
      }
      if (
        !timer.standDone &&
        !timer.moment &&
        timer.standSnoozeUntil !== null &&
        now >= timer.standSnoozeUntil &&
        now < timer.endsAt
      ) {
        const waterToo = !timer.waterDone;
        return {
          next: {
            ...state,
            timer: {
              ...timer,
              standSnoozeUntil: null,
              moment: { kind: 'stand', waterToo, preview: false },
            },
          },
          events: [{ kind: 'stand', waterToo }],
        };
      }
      if (now >= timer.endsAt) return completeBreak(state);
      return { next: state, events: [] };
    }

    let audioContext = null;

    function playCue(kind, enabled) {
      if (!enabled) return;
      try {
        const AudioCtor = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtor) return;
        if (!audioContext) audioContext = new AudioCtor();
        if (audioContext.state === 'suspended') {
          const resumed = audioContext.resume();
          if (resumed && typeof resumed.catch === 'function') resumed.catch(() => {});
        }
        const notes = kind === 'water'
          ? [783.99, 1046.5]
          : kind === 'stand'
            ? [523.25, 659.25, 783.99]
            : [659.25, 880];
        const start = audioContext.currentTime + 0.03;
        notes.forEach((frequency, index) => {
          const oscillator = audioContext.createOscillator();
          const gain = audioContext.createGain();
          oscillator.type = 'sine';
          oscillator.frequency.value = frequency;
          const at = start + index * 0.155;
          gain.gain.setValueAtTime(0.0001, at);
          gain.gain.exponentialRampToValueAtTime(0.08, at + 0.025);
          gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.52);
          oscillator.connect(gain);
          gain.connect(audioContext.destination);
          oscillator.start(at);
          oscillator.stop(at + 0.56);
        });
      } catch (error) {
        /* Audio is a courtesy; a blocked context must not break the timer. */
      }
    }

    function showNotification(title, body, tag) {
      if (typeof window.Notification === 'undefined') return;
      if (window.Notification.permission !== 'granted') return;
      try {
        new window.Notification(title, { body, tag, silent: true });
      } catch (error) {
        /* Some hosts reject constructing a notification; the in-app card remains. */
      }
    }

    function useLocaleRevision(locale) {
      const [, bump] = useState(0);
      useEffect(() => {
        if (!locale || typeof locale.subscribe !== 'function') return undefined;
        return locale.subscribe(() => bump((value) => value + 1));
      }, [locale]);
    }

    function createWidget(locale) {
      const t = locale && typeof locale.bind === 'function'
        ? locale.bind(NS)
        : (key) => key;

      function Icon(props) {
        return h('span', {
          className: props.className || 'dr-ico',
          'aria-hidden': 'true',
          dangerouslySetInnerHTML: { __html: ICONS[props.name] || '' },
        });
      }

      function statNumber(value) {
        return h('b', null, String(value));
      }

      return function DeskRhythmWidget() {
        useLocaleRevision(locale);
        const [state, setState] = useState(loadState);
        const stateRef = useRef(state);
        const [now, setNow] = useState(() => Date.now());
        const [drag, setDrag] = useState(null);
        const [note, setNote] = useState(null);
        const [draft, setDraft] = useState('');
        const rootRef = useRef(null);
        const dragRef = useRef(null);
        const suppressClickRef = useRef(false);
        const inputRef = useRef(null);

        function commit(next) {
          stateRef.current = next;
          setState(next);
        }

        function announce(events, eventState) {
          for (const event of events) {
            if (eventState.settings.sound) playCue(event.kind, true);
            if (!eventState.settings.notify) continue;
            if (event.kind === 'water') {
              showNotification(t('appName') + ' · ' + t('waterMomentTitle'), t('waterMomentBody'), 'desk-rhythm-water');
            } else if (event.kind === 'stand') {
              showNotification(
                t('appName') + ' · ' + t('standMomentTitle'),
                event.waterToo ? t('standWithWaterBody') : t('standMomentBody'),
                'desk-rhythm-stand',
              );
            } else {
              showNotification(t('appName') + ' · ' + t('breakEndTitle'), t('breakEndBody'), 'desk-rhythm-break');
            }
          }
        }

        function tick() {
          const at = Date.now();
          const today = dayKey(new Date(at));
          if (stateRef.current.stats.date !== today) {
            commit({ ...stateRef.current, stats: { date: today, water: 0, stand: 0, focus: 0 } });
          }
          const result = advance(stateRef.current, at);
          if (result.next !== stateRef.current) {
            commit(result.next);
            if (result.events.length) announce(result.events, result.next);
            if (result.events.some((event) => event.kind === 'water' || event.kind === 'stand')) {
              if (stateRef.current.ui.view !== 'timer') {
                commit({ ...stateRef.current, ui: { ...stateRef.current.ui, view: 'timer' } });
              }
            }
          }
          setNow(at);
        }

        useEffect(() => {
          saveState(state);
        }, [state]);

        useEffect(() => {
          if (state.timer.status !== 'running') return undefined;
          const id = window.setInterval(tick, 1000);
          const onVisible = () => {
            if (document.visibilityState === 'visible') tick();
          };
          document.addEventListener('visibilitychange', onVisible);
          tick();
          return () => {
            window.clearInterval(id);
            document.removeEventListener('visibilitychange', onVisible);
          };
        }, [state.timer.status, state.timer.mode, state.timer.endsAt]);

        useEffect(() => {
          const onResize = () => {
            const current = stateRef.current;
            const pos = current.ui.pos;
            if (!pos) return;
            const x = clamp(pos.x, -320 + 88, window.innerWidth - 88);
            const y = clamp(pos.y, 0, window.innerHeight - 56);
            if (x !== pos.x || y !== pos.y) {
              commit({ ...current, ui: { ...current.ui, pos: { x, y } } });
            }
          };
          window.addEventListener('resize', onResize);
          return () => window.removeEventListener('resize', onResize);
        }, []);

        useEffect(() => {
          if (state.ui.view === 'tasks' && state.tasks.length === 0 && inputRef.current) {
            inputRef.current.focus();
          }
        }, [state.ui.view, state.tasks.length]);

        const timer = state.timer;
        const settings = state.settings;
        const stats = state.stats;
        const tasks = state.tasks;
        const currentTask = (timer.mode === 'focus' && timer.taskId
          ? tasks.find((task) => task.id === timer.taskId)
          : null) || tasks.find((task) => task.id === state.activeTaskId) || null;
        const remainingMs = timer.status === 'running' && timer.endsAt !== null
          ? Math.max(0, timer.endsAt - now)
          : Math.max(0, timer.remainingMs);
        const totalMs = Math.max(1000, timer.durationMs || durationFor(timer.mode, settings));
        const progress = clamp(1 - remainingMs / totalMs, 0, 1);
        const remainingText = formatDuration(remainingMs);
        const modeLabel = timer.mode === 'short' ? t('modeShort') : timer.mode === 'long' ? t('modeLong') : t('modeFocus');
        const statusLabel = timer.status === 'running' ? t('statusRunning') : timer.status === 'paused' ? t('statusPaused') : t('statusIdle');
        const currentRound = timer.mode === 'focus'
          ? Math.min(timer.cycle + 1, settings.cycles)
          : Math.min(Math.max(timer.cycle, 1), settings.cycles);
        const roundText = t('round', { n: currentRound, total: settings.cycles });
        const openTasks = tasks.filter((task) => !task.done);
        const doneTasks = tasks.filter((task) => task.done);
        const accentMode = timer.mode;
        const pos = drag || state.ui.pos;

        function setView(view) {
          setNote(null);
          commit({ ...stateRef.current, ui: { ...stateRef.current.ui, view } });
        }

        function primaryAction() {
          const at = Date.now();
          const current = stateRef.current;
          if (current.timer.status === 'running') {
            if (current.timer.mode === 'focus') commit(pauseTimer(current, at));
            else commit(skipTimer(current, at));
          } else if (current.timer.status === 'paused') {
            commit(resumeTimer(current, at));
          } else {
            commit(startFocus(current, at));
          }
          setNow(at);
        }

        function pauseAction() {
          const current = stateRef.current;
          commit(pauseTimer(current, Date.now()));
          setNow(Date.now());
        }

        function secondaryAction() {
          const current = stateRef.current;
          if (current.timer.status === 'idle') {
            commit(resetTimer(current));
          } else {
            commit(skipTimer(current, Date.now()));
          }
          setNow(Date.now());
        }

        function resetAction() {
          commit(resetTimer(stateRef.current));
          setNow(Date.now());
        }

        function patchSettings(patch) {
          const current = stateRef.current;
          const nextSettings = sanitizeSettings({ ...current.settings, ...patch });
          let nextTimer = current.timer;
          if (nextTimer.status === 'idle' && nextTimer.mode === 'focus') {
            const duration = durationFor('focus', nextSettings);
            nextTimer = { ...nextTimer, durationMs: duration, remainingMs: duration };
          }
          commit({ ...current, settings: nextSettings, timer: nextTimer });
        }

        function toggleSound() {
          const next = !stateRef.current.settings.sound;
          patchSettings({ sound: next });
          if (next) playCue('water', true);
        }

        async function toggleNotify() {
          const current = stateRef.current;
          if (current.settings.notify) {
            patchSettings({ notify: false });
            return;
          }
          if (typeof window.Notification === 'undefined') {
            setNote(t('notifyUnsupported'));
            return;
          }
          if (window.Notification.permission === 'granted') {
            patchSettings({ notify: true });
            return;
          }
          if (window.Notification.permission === 'denied') {
            setNote(t('notifyBlocked'));
            return;
          }
          try {
            const permission = await window.Notification.requestPermission();
            if (permission === 'granted') patchSettings({ notify: true });
            else setNote(t('notifyDenied'));
          } catch (error) {
            setNote(t('notifyDenied'));
          }
        }

        function previewMoment() {
          const current = stateRef.current;
          commit({
            ...current,
            ui: { ...current.ui, view: 'timer' },
            timer: {
              ...current.timer,
              moment: { kind: 'water', waterToo: false, preview: true },
            },
          });
        }

        function momentDone() {
          const current = stateRef.current;
          const moment = current.timer.moment;
          if (!moment) return;
          if (moment.preview) {
            commit({ ...current, timer: { ...current.timer, moment: null } });
            return;
          }
          let next = current;
          if (moment.kind === 'water') {
            next = bumpStats(current, 'water');
          } else {
            next = bumpStats(current, 'stand');
            if (moment.waterToo) next = bumpStats(next, 'water');
          }
          commit({
            ...next,
            timer: {
              ...next.timer,
              waterDone: moment.kind === 'water' || moment.waterToo ? true : next.timer.waterDone,
              standDone: moment.kind === 'stand' ? true : next.timer.standDone,
              waterDueAt: null,
              standSnoozeUntil: null,
              moment: null,
            },
          });
          playCue(moment.kind, next.settings.sound);
        }

        function snoozeMoment() {
          const current = stateRef.current;
          const moment = current.timer.moment;
          if (!moment) return;
          if (moment.preview) {
            commit({ ...current, timer: { ...current.timer, moment: null } });
            return;
          }
          const at = Date.now();
          if (moment.kind === 'water') {
            commit({
              ...current,
              timer: {
                ...current.timer,
                moment: null,
                waterDueAt: at + 5 * 60000,
              },
            });
          } else {
            commit({
              ...current,
              timer: {
                ...current.timer,
                moment: null,
                standSnoozeUntil: at + 3 * 60000,
              },
            });
          }
        }

        function addTask(event) {
          if (event) event.preventDefault();
          const title = draft.trim().slice(0, 120);
          if (!title) return;
          const current = stateRef.current;
          const task = { id: uid(), title, done: false, tomatoes: 0, createdAt: Date.now() };
          const timerNext = current.timer.mode === 'focus' && current.timer.status !== 'idle' && !current.timer.taskId
            ? { ...current.timer, taskId: task.id }
            : current.timer;
          commit({
            ...current,
            tasks: [...current.tasks, task],
            activeTaskId: current.activeTaskId || task.id,
            timer: timerNext,
          });
          setDraft('');
          if (inputRef.current) inputRef.current.focus();
        }

        function selectTask(id) {
          const current = stateRef.current;
          const timerNext = current.timer.mode === 'focus' && current.timer.status !== 'idle'
            ? { ...current.timer, taskId: id }
            : current.timer;
          commit({ ...current, activeTaskId: id, timer: timerNext });
        }

        function toggleTask(id) {
          const current = stateRef.current;
          const target = current.tasks.find((task) => task.id === id);
          if (!target) return;
          const tasksNext = current.tasks.map((task) => task.id === id ? { ...task, done: !task.done } : task);
          let activeTaskId = current.activeTaskId;
          if (!target.done && activeTaskId === id) {
            const next = tasksNext.find((task) => !task.done);
            activeTaskId = next ? next.id : null;
          }
          if (target.done && !activeTaskId) activeTaskId = id;
          commit({ ...current, tasks: tasksNext, activeTaskId });
        }

        function deleteTask(id) {
          const current = stateRef.current;
          const tasksNext = current.tasks.filter((task) => task.id !== id);
          let activeTaskId = current.activeTaskId;
          if (activeTaskId === id) {
            const next = tasksNext.find((task) => !task.done);
            activeTaskId = next ? next.id : null;
          }
          const timerNext = current.timer.taskId === id ? { ...current.timer, taskId: null } : current.timer;
          commit({ ...current, tasks: tasksNext, activeTaskId, timer: timerNext });
        }

        function toggleCollapse() {
          const current = stateRef.current;
          commit({ ...current, ui: { ...current.ui, collapsed: !current.ui.collapsed } });
        }

        function expand() {
          const current = stateRef.current;
          if (!current.ui.collapsed) return;
          commit({ ...current, ui: { ...current.ui, collapsed: false } });
        }

        function onHeaderPointerDown(event) {
          if (event.button !== undefined && event.button !== 0) return;
          const isPill = event.currentTarget && event.currentTarget.classList
            ? event.currentTarget.classList.contains('dr-pill')
            : false;
          const target = event.target;
          if (!isPill && target && typeof target.closest === 'function' && target.closest('button')) return;
          const element = rootRef.current;
          if (!element) return;
          const rect = element.getBoundingClientRect();
          dragRef.current = {
            px: event.clientX,
            py: event.clientY,
            ox: rect.left,
            oy: rect.top,
            w: rect.width,
            h: rect.height,
            moved: false,
            pointerId: event.pointerId,
          };
          setDrag(null);
          if (event.currentTarget && event.currentTarget.setPointerCapture) {
            try { event.currentTarget.setPointerCapture(event.pointerId); } catch (error) { /* ignore */ }
          }
        }

        function onHeaderPointerMove(event) {
          const info = dragRef.current;
          if (!info) return;
          const dx = event.clientX - info.px;
          const dy = event.clientY - info.py;
          if (!info.moved && Math.abs(dx) + Math.abs(dy) > 4) info.moved = true;
          if (!info.moved) return;
          const x = clamp(info.ox + dx, -info.w + 88, window.innerWidth - 88);
          const y = clamp(info.oy + dy, 0, window.innerHeight - 56);
          setDrag({ x, y });
        }

        function onHeaderPointerUp(event) {
          const info = dragRef.current;
          if (!info) return;
          dragRef.current = null;
          if (event.currentTarget && event.currentTarget.releasePointerCapture) {
            try { event.currentTarget.releasePointerCapture(info.pointerId); } catch (error) { /* ignore */ }
          }
          if (info.moved) {
            const x = clamp(info.ox + (event.clientX - info.px), -info.w + 88, window.innerWidth - 88);
            const y = clamp(info.oy + (event.clientY - info.py), 0, window.innerHeight - 56);
            commit({ ...stateRef.current, ui: { ...stateRef.current.ui, pos: { x, y } } });
            suppressClickRef.current = true;
            window.setTimeout(() => { suppressClickRef.current = false; }, 400);
          }
          setDrag(null);
        }

        function onHeaderPointerCancel() {
          dragRef.current = null;
          setDrag(null);
        }

        function onPillClick() {
          if (suppressClickRef.current) {
            suppressClickRef.current = false;
            return;
          }
          expand();
        }

        function renderIconButton(name, label, onClick, on) {
          return h('button', {
            type: 'button',
            className: 'dr-ibtn',
            'data-on': on ? '1' : '0',
            'aria-label': label,
            title: label,
            onClick,
          }, h(Icon, { name }));
        }

        function renderStepper(label, value, unit, min, max, step, onChange) {
          return h('div', { className: 'dr-set-row' },
            h('span', { className: 'dr-set-label' }, label),
            h('div', { className: 'dr-stepper' },
              h('button', {
                type: 'button',
                className: 'dr-step',
                disabled: value <= min,
                'aria-label': label + ' ' + t('minus'),
                onClick: () => onChange(clamp(value - step, min, max)),
              }, '−'),
              h('span', { className: 'dr-step-val' }, value + ' ' + unit),
              h('button', {
                type: 'button',
                className: 'dr-step',
                disabled: value >= max,
                'aria-label': label + ' ' + t('plus'),
                onClick: () => onChange(clamp(value + step, min, max)),
              }, '+'),
            ),
          );
        }

        function renderToggle(label, hint, on, onClick, disabled) {
          return h('div', { className: 'dr-set-row' },
            h('div', null,
              h('span', { className: 'dr-set-label' }, label),
              h('span', { className: 'dr-set-hint' }, hint),
            ),
            h('button', {
              type: 'button',
              role: 'switch',
              'aria-checked': on ? 'true' : 'false',
              'aria-label': label,
              className: 'dr-toggle',
              'data-on': on ? '1' : '0',
              disabled: !!disabled,
              onClick,
            }, h('span', { className: 'dr-sr' }, on ? t('on') : t('off'))),
          );
        }

        const notificationProblem = typeof window.Notification === 'undefined'
          ? 'unsupported'
          : window.Notification.permission === 'denied'
            ? 'blocked'
            : null;

        const header = h('header', {
          className: 'dr-head',
          onPointerDown: onHeaderPointerDown,
          onPointerMove: onHeaderPointerMove,
          onPointerUp: onHeaderPointerUp,
          onPointerCancel: onHeaderPointerCancel,
          title: t('dragHint'),
        },
          h('span', { className: 'dr-mark', 'aria-hidden': 'true', dangerouslySetInnerHTML: { __html: ICONS.drop } }),
          h('div', { className: 'dr-brand' },
            h('span', { className: 'dr-name' }, t('appName')),
            h('span', { className: 'dr-sub' }, t('tagline')),
          ),
          h('div', { className: 'dr-head-actions' },
            renderIconButton('tasks', t('tasksButton'), () => setView(state.ui.view === 'tasks' ? 'timer' : 'tasks'), state.ui.view === 'tasks'),
            renderIconButton('gear', t('settingsButton'), () => setView(state.ui.view === 'settings' ? 'timer' : 'settings'), state.ui.view === 'settings'),
            renderIconButton('chevron', t('collapseButton'), toggleCollapse, false),
          ),
        );

        function renderTimerView() {
          const circumference = 2 * Math.PI * 84;
          const dashOffset = circumference * (1 - progress);
          const showEmptyHint = !currentTask && timer.status === 'idle' && tasks.length === 0;
          const showBreakHint = timer.hint === 'breakEnd' && timer.status === 'idle';
          const primaryLabel = timer.status === 'running'
            ? (timer.mode === 'focus' ? t('pause') : t('endBreak'))
            : timer.status === 'paused'
              ? t('resume')
              : t('startFocus');
          let secondary = null;
          if (timer.status === 'idle') {
            secondary = { label: t('reset'), onClick: resetAction, disabled: timer.cycle === 0 };
          } else if (timer.mode === 'focus') {
            secondary = timer.status === 'running'
              ? { label: t('skip'), onClick: secondaryAction }
              : { label: t('reset'), onClick: resetAction };
          } else {
            secondary = timer.status === 'running'
              ? { label: t('pause'), onClick: pauseAction }
              : { label: t('endBreak'), onClick: secondaryAction };
          }
          return h('div', { className: 'dr-view dr-view--timer', key: 'timer' },
            h('div', { className: 'dr-ring-wrap' },
              h('svg', { className: 'dr-ring-svg', viewBox: '0 0 200 200', 'aria-hidden': 'true' },
                h('circle', { cx: 100, cy: 100, r: 93, className: 'dr-ring-ticks' }),
                h('circle', { cx: 100, cy: 100, r: 84, className: 'dr-ring-track' }),
                h('circle', {
                  cx: 100,
                  cy: 100,
                  r: 84,
                  className: 'dr-ring-progress',
                  strokeDasharray: circumference,
                  strokeDashoffset: dashOffset,
                }),
              ),
              h('div', { className: 'dr-face' },
                h('span', { className: 'dr-time', 'aria-label': remainingText }, remainingText),
                h('span', { className: 'dr-mode' },
                  h('span', { className: 'dr-mode-dot' }),
                  modeLabel,
                ),
                h('span', { className: 'dr-status' }, statusLabel),
              ),
            ),
            h('div', { className: 'dr-cycles' },
              h('div', { className: 'dr-dots', 'aria-hidden': 'true' },
                Array.from({ length: settings.cycles }, (_, index) => h('span', {
                  key: index,
                  className: 'dr-dot',
                  'data-on': index < Math.min(timer.cycle, settings.cycles) ? '1' : '0',
                })),
              ),
              h('span', { className: 'dr-round' }, roundText),
            ),
            h('button', {
              type: 'button',
              className: 'dr-task',
              onClick: () => setView('tasks'),
              title: t('chooseTask'),
            },
              h('span', { className: 'dr-task-dot', 'aria-hidden': 'true' }),
              h('span', {
                className: 'dr-task-title',
                'data-empty': currentTask ? '0' : '1',
              }, currentTask ? currentTask.title : t('noTask')),
              h('span', { className: 'dr-task-count' }, currentTask ? currentTask.tomatoes + ' ' + t('roundUnit') : t('chooseTask')),
              h('span', { className: 'dr-task-chev', 'aria-hidden': 'true' },
                h('span', { dangerouslySetInnerHTML: { __html: ICONS.chevron } }),
              ),
            ),
            showBreakHint
              ? h('p', { className: 'dr-hint' }, t('breakEndHint'))
              : showEmptyHint
                ? h('p', { className: 'dr-hint' }, t('emptyTaskHint'))
                : null,
            h('div', { className: 'dr-actions' },
              h('button', { type: 'button', className: 'dr-primary', onClick: primaryAction }, primaryLabel),
              secondary
                ? h('button', {
                    type: 'button',
                    className: 'dr-ghost',
                    onClick: secondary.onClick,
                    disabled: !!secondary.disabled,
                  }, secondary.label)
                : null,
            ),
          );
        }

        function renderTaskRow(task) {
          const active = task.id === state.activeTaskId && !task.done;
          return h('div', {
            key: task.id,
            className: 'dr-row',
            'data-active': active ? '1' : '0',
            'data-done': task.done ? '1' : '0',
            onClick: (event) => {
              if (task.done) return;
              if (event.target && event.target.closest && event.target.closest('button')) return;
              selectTask(task.id);
            },
          },
            h('button', {
              type: 'button',
              className: 'dr-row-main',
              disabled: task.done,
              onClick: () => selectTask(task.id),
              title: task.done ? task.title : t('chooseTask'),
            },
              h('span', { className: 'dr-row-dot', 'aria-hidden': 'true' }),
              h('span', { className: 'dr-row-title' }, task.title),
            ),
            h('span', { className: 'dr-row-count' }, task.tomatoes + ' ' + t('roundUnit')),
            h('button', {
              type: 'button',
              className: 'dr-row-btn',
              'data-check': '1',
              'aria-label': task.done ? t('markUndone') : t('markDone'),
              title: task.done ? t('markUndone') : t('markDone'),
              onClick: () => toggleTask(task.id),
            }, h(Icon, { name: 'check' })),
            h('button', {
              type: 'button',
              className: 'dr-row-btn',
              'aria-label': t('deleteTask'),
              title: t('deleteTask'),
              onClick: () => deleteTask(task.id),
            }, h(Icon, { name: 'close' })),
          );
        }

        function renderTasksView() {
          return h('div', { className: 'dr-view', key: 'tasks' },
            h('div', { className: 'dr-view-head' },
              h('button', { type: 'button', className: 'dr-back', 'aria-label': t('backToTimer'), title: t('backToTimer'), onClick: () => setView('timer') },
                h(Icon, { name: 'arrow' }),
              ),
              h('span', { className: 'dr-view-title' }, t('tasksTitle')),
              h('span', { className: 'dr-view-count' }, String(openTasks.length)),
            ),
            h('form', { className: 'dr-add', onSubmit: addTask },
              h('input', {
                ref: inputRef,
                className: 'dr-input',
                type: 'text',
                value: draft,
                maxLength: 120,
                placeholder: t('addTaskPlaceholder'),
                'aria-label': t('addTaskPlaceholder'),
                onChange: (event) => setDraft(event.target.value),
              }),
              h('button', { type: 'submit', className: 'dr-add-btn', disabled: !draft.trim(), 'aria-label': t('add'), title: t('add') },
                h(Icon, { name: 'plus' }),
              ),
            ),
            tasks.length === 0
              ? h('p', { className: 'dr-empty' }, t('emptyTasks'))
              : h('div', { className: 'dr-list' },
                  openTasks.map(renderTaskRow),
                  doneTasks.length > 0
                    ? h('div', { className: 'dr-divider' }, t('doneSection', { n: doneTasks.length }))
                    : null,
                  doneTasks.map(renderTaskRow),
                ),
            h('div', { className: 'dr-view-foot' },
              h('button', { type: 'button', className: 'dr-ghost', onClick: () => setView('timer') }, t('backToTimer')),
            ),
          );
        }

        function renderSettingsView() {
          return h('div', { className: 'dr-view', key: 'settings' },
            h('div', { className: 'dr-view-head' },
              h('button', { type: 'button', className: 'dr-back', 'aria-label': t('backToTimer'), title: t('backToTimer'), onClick: () => setView('timer') },
                h(Icon, { name: 'arrow' }),
              ),
              h('span', { className: 'dr-view-title' }, t('settingsTitle')),
            ),
            renderStepper(t('focusLength'), settings.focusMin, t('minuteUnit'), 5, 90, 5, (value) => patchSettings({ focusMin: value })),
            renderStepper(t('shortLength'), settings.shortMin, t('minuteUnit'), 1, 30, 1, (value) => patchSettings({ shortMin: value })),
            renderStepper(t('longLength'), settings.longMin, t('minuteUnit'), 5, 60, 5, (value) => patchSettings({ longMin: value })),
            renderStepper(t('longEvery'), settings.cycles, t('roundUnitPlural'), 2, 8, 1, (value) => patchSettings({ cycles: value })),
            h('div', { className: 'dr-set-row dr-water-rhythm' },
              h('div', null,
                h('span', { className: 'dr-set-label' }, t('waterRhythm')),
                h('span', { className: 'dr-set-hint' }, t('waterRhythmHint')),
              ),
            ),
            renderToggle(t('sound'), t('soundHint'), settings.sound, toggleSound, false),
            renderToggle(
              t('notifications'),
              notificationProblem === 'blocked' ? t('notifyBlocked') : notificationProblem === 'unsupported' ? t('notifyUnsupported') : t('notifyHint'),
              settings.notify,
              toggleNotify,
              !!notificationProblem,
            ),
            note ? h('p', { className: 'dr-note' }, note) : null,
            h('div', { className: 'dr-settings-actions' },
              h('button', { type: 'button', className: 'dr-ghost', onClick: previewMoment }, t('preview')),
              h('button', { type: 'button', className: 'dr-ghost', onClick: resetAction }, t('resetTimer')),
            ),
            h('p', { className: 'dr-note' }, t('settingsNote')),
          );
        }

        function renderMoment() {
          const moment = timer.moment;
          if (!moment) return null;
          const isWater = moment.kind === 'water';
          const title = isWater ? t('waterMomentTitle') : t('standMomentTitle');
          const body = isWater
            ? t('waterMomentBody')
            : moment.waterToo
              ? t('standWithWaterBody')
              : t('standMomentBody');
          const doneLabel = isWater
            ? t('waterDone')
            : moment.waterToo
              ? t('standWithWaterDone')
              : t('standDone');
          return h('div', {
            className: 'dr-moment',
            'data-kind': moment.kind,
            role: 'alertdialog',
            'aria-labelledby': 'dr-moment-title',
            'aria-describedby': 'dr-moment-body',
          },
            h('span', { className: 'dr-moment-time' }, formatDuration(remainingMs)),
            h('div', { className: 'dr-art', 'aria-hidden': 'true', dangerouslySetInnerHTML: { __html: isWater ? ART.water : ART.stand } }),
            h('h2', { className: 'dr-moment-title', id: 'dr-moment-title' }, title),
            h('p', { className: 'dr-moment-body', id: 'dr-moment-body' }, body),
            moment.preview ? h('p', { className: 'dr-note dr-note--center' }, t('previewNote')) : null,
            moment.preview
              ? h('div', { className: 'dr-moment-actions' },
                  h('button', { type: 'button', className: 'dr-primary', onClick: momentDone }, t('gotIt')),
                )
              : h('div', { className: 'dr-moment-actions' },
                  h('button', { type: 'button', className: 'dr-primary', onClick: momentDone }, doneLabel),
                  h('button', { type: 'button', className: 'dr-ghost', onClick: snoozeMoment }, isWater ? t('waterSnooze') : t('standSnooze')),
                ),
          );
        }

        function renderCard() {
          return h('section', {
            className: 'dr-card',
            'data-mode': accentMode,
            'data-moment': timer.moment ? '1' : '0',
            role: 'region',
            'aria-label': t('appName'),
          },
            header,
            state.ui.view === 'tasks'
              ? renderTasksView()
              : state.ui.view === 'settings'
                ? renderSettingsView()
                : renderTimerView(),
            h('footer', { className: 'dr-stats' },
              h('span', { className: 'dr-stat', title: t('statWaterAria', { n: stats.water }) },
                statNumber(stats.water),
                h('span', null, t('unitWater')),
              ),
              h('span', { className: 'dr-stat', title: t('statStandAria', { n: stats.stand }) },
                statNumber(stats.stand),
                h('span', null, t('unitStand')),
              ),
              h('span', { className: 'dr-stat', title: t('statFocusAria', { n: stats.focus }) },
                statNumber(stats.focus),
                h('span', null, t('unitFocus')),
              ),
            ),
            renderMoment(),
          );
        }

        function renderPill() {
          const circumference = 2 * Math.PI * 27;
          const dashOffset = circumference * (1 - progress);
          const moment = timer.moment;
          const badgeKind = moment ? moment.kind : null;
          return h('button', {
            type: 'button',
            className: 'dr-pill',
            'data-mode': accentMode,
            'data-free': pos ? '1' : '0',
            title: t('expand') + ' · ' + remainingText + ' · ' + modeLabel,
            'aria-label': t('expand') + ' · ' + t('appName') + ' · ' + remainingText,
            onPointerDown: onHeaderPointerDown,
            onPointerMove: onHeaderPointerMove,
            onPointerUp: onHeaderPointerUp,
            onPointerCancel: onHeaderPointerCancel,
            onClick: onPillClick,
          },
            h('svg', { className: 'dr-pill-ring', viewBox: '0 0 60 60', 'aria-hidden': 'true' },
              h('circle', { cx: 30, cy: 30, r: 27, className: 'dr-pill-track' }),
              h('circle', {
                cx: 30,
                cy: 30,
                r: 27,
                className: 'dr-pill-progress',
                strokeDasharray: circumference,
                strokeDashoffset: dashOffset,
              }),
            ),
            h('span', { className: 'dr-pill-time' }, remainingText),
            badgeKind
              ? h('span', { className: 'dr-pill-badge', 'data-kind': badgeKind, 'aria-hidden': 'true' },
                  h(Icon, { name: badgeKind === 'water' ? 'drop' : 'stand' }),
                )
              : null,
          );
        }

        return h('div', {
          ref: rootRef,
          className: 'dr-root' + (state.ui.collapsed ? ' dr-root--pill' : ''),
          'data-free': pos ? '1' : '0',
          'data-dragging': drag ? '1' : '0',
          style: pos ? { left: pos.x + 'px', top: pos.y + 'px' } : undefined,
        },
          h('style', null, CSS),
          state.ui.collapsed ? renderPill() : renderCard(),
        );
      };
    }

    function apply(ctx) {
      ctx.effect(
        () => ctx.locale.register(NS, { zh: ZH, en: EN }),
        'desk-rhythm: dictionaries',
      );
      const Widget = createWidget(ctx.locale);
      ctx.slots.inject('shell.overlay', () => ctx.slots.register({
        name: 'shell.overlay',
        id: 'desk-rhythm',
        order: 40,
      }, Widget));
    }

    return {
      inject: ['slots', 'locale'],
      apply,
    };
  },
});
