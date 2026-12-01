---
name: test-case-generate
description: Use when approved requirements and business rules must become reviewed functional test cases, regression impact, execution handoff, or test-discovered case updates without creating a competing baseline.
license: MIT
metadata:
  author: ai-test-engineer
  version: "0.9.0"
---

# 测试用例生成与反哺

正式测试用例只有一个团队审核基线。本Skill负责生成或更新该基线，并为自动化派生执行包；自动化脚本不得另建一套预期。

## 多端权限覆盖（必需）

涉及权限的设计、测试和修复回归，先读取 [权限测试设计规范](references/permission-testing.md) 的“多端 × 权限组合”要求。先盘点全部适用配置端与消费端，再逐端列权限组合并绑定用例；执行后逐格登记 run_id、状态和证据。一个端通过不能代表其他端通过，商家版不能因同属 H5/Web 被省略。阻塞/未执行/有依据不适用必须明确，快速与一站式模式同样执行。

## 交互体验覆盖（必需）

涉及 UI 的用例设计、执行及回归，必须读取 [交互体验检查](../requirement-grounded-functional-testing/references/interaction-experience.md)，在既有计划/章程中逐项评估六个维度，执行时留存过程证据，并在报告回填覆盖与问题分流。快速、一站式模式也不得省略；最终数据正确不能代替交互体验通过。

## 输入与执行边界

读取审核过的本地需求说明、业务规则和对应审核记录。记录本轮使用的文件版本。未取得人工确认的条目只做草案，并列出需要谁回答什么问题。此技能负责设计与复核用例；用例执行及其结果另行记录。

## 用例设计

为每个已确认断言写至少一个可观察的用例。每条用例给出稳定 ID、需求 ID、断言 ID、角色、前提、输入、操作、可观察结果和来源。按各自可独立失败的结果拆开正常流程、边界值、失败/恢复及状态变更，保留未覆盖项与原因。

用户故事采用「作为【角色】，我想要【动作】，以便【目标】」表达。在用例中用「给定【前提】，当【动作】，则【可观察结果】」对应同一故事；没有来源的阈值列为待确认。

涉及列表或写入后的查询时，使用随附的列表结果一致性规范。涉及权限时，使用随附的角色授权矩阵，以需求明示的角色与业务动作作为范围。

## 审核产物

在项目内保存用例清单与需求 → 断言 → 用例追溯表。逐条检查引用是否存在、观察点是否具体、失败分支是否覆盖；把未覆盖项及原因列在表末。结果报告采用随附的固定报告格式。实际未执行的用例标记「未执行」，人工审核通过后再冻结本地基线。
