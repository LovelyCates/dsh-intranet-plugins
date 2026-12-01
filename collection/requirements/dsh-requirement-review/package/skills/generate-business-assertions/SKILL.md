---
name: generate-business-assertions
description: Use when reviewed requirements and current business knowledge must be converted into traceable business-flow rules, atomic assertions, change sets, and a human review gate before test-case generation.
license: MIT
metadata:
  author: ai-test-engineer
  version: "0.4.2"
---

# 生成业务流程与原子断言

建立两层规则模型：`BF-*` 描述参与者、平台、顺序、状态迁移和下游回读；`A-*` 描述一条可独立验证的业务预期。系统地图和AI推导只能产生候选，不能自动升级为已确认规则。

## 输入门禁

- 使用审核通过且带哈希的需求说明或用户明确认可的等价来源。
- 加载当前规则基线、系统地图、角色、实体、平台、接口和已有产品决策。
- 记录来源版本、适用范围和冲突；检索结果未经权威基线校验时只作为风险线索。

## 建模

1. 将功能拓扑标为 `isolated`、`linked_confirmed`、`linked_candidate` 或 `pending`。
2. 已确认关联功能建立完整 `BF-<DOMAIN>-NNN`；孤立功能也建立模块内流程。流程包含触发、参与者、平台、前置、起止状态、顺序步骤、可观察输出和失败分支。
3. 每个流程步骤引用一个或多个 `A-*`。断言采用“在前置状态下，当角色或系统触发动作时，系统必须/不得产生可观察结果”的单一语义。
4. 字段、公式、权限、状态、范围、幂等、并发和失败回滚能够独立失败时拆开。
5. 更新当前基线时标记 `ADD/MODIFY/REMOVE/UNCHANGED`；修改保留稳定ID和旧值，删除保留审核记录，不能从“本次没提到”推断删除。
6. 来源冲突、关键参数缺失和候选关系保留为待确认项，不自行选边。

涉及新增、编辑、导入、关联/取消关联、改派或状态修改，且结果被列表查询消费时，加载 [写入后搜索与筛选生效规则](../test-case-generate/references/list-result-consistency.md)。在适用 `BF-*` 中纳入写入、回显、新条件查询/筛选、旧条件结果及持久化回读，并拆出对应 `A-*`；回显正确不能替代搜索可达和筛选归属正确。关联后验证对象身份与可查询属性一致，不强制具体存储实现。

## 本地审核

按流程列出稳定需求 ID、业务断言 ID、前提、动作、可观察结果和来源定位。保存本次业务规则及待决项到项目审核目录。对新增、修改或删除项逐条标明原因、影响和要复核的人。

让需求负责人核对每条断言。只有对方实际确认的决定，才在同目录审核记录中写入审核状态、来源版本和确认内容。仍有冲突的条目保留为待确认；下游仅使用已确认的业务规则。用例反向引用断言 ID，保留完整的需求 → 规则 → 用例链路。
