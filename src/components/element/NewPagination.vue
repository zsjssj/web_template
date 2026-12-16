<template>
  <el-pagination v-bind="$attrs">
    <template v-for="(_, name) in $slots" #[name]>
      <slot :name="name" />
    </template>
  </el-pagination>
</template>

<script lang="ts" setup></script>

<style scoped>
.el-pagination {
  /* 基础核心变量重写（对应默认尺寸） */
  --el-pagination-font-size: 0.875rem;      /* 14px */
  --el-pagination-bg-color: var(--el-fill-color-blank);
  --el-pagination-text-color: var(--el-text-color-primary);
  --el-pagination-border-radius: 0.125rem;  /* 2px */
  --el-pagination-button-color: var(--el-text-color-regular);
  --el-pagination-button-width: 2rem;       /* 32px */
  --el-pagination-button-height: 2rem;      /* 32px */
  --el-pagination-button-bg-color: var(--el-fill-color-blank);
  --el-pagination-hover-color: var(--el-color-primary);
  --el-pagination-line-height: 2rem;

  white-space: nowrap;
  padding: 0.125rem 0; /* 2px 0 */
  color: var(--el-pagination-text-color);
  font-size: var(--el-pagination-font-size);
  display: flex;
  align-items: center;
}

.el-pagination.is-background {
  --el-pagination-button-bg-color: var(--el-fill-color-light);
}

.el-pagination :deep(.el-input) {
  --el-input-font-size: var(--el-pagination-font-size);
  --el-input-height: var(--el-pagination-button-height);
  --el-input-border-radius: var(--el-pagination-border-radius);
}

.el-pagination :deep(.el-input__wrapper) {
  padding: 0 0.5rem;
  box-sizing: border-box;
  height: var(--el-pagination-button-height) !important;
}

.el-pagination :deep(.el-input__inner) {
  font-size: var(--el-pagination-font-size);
  height: 100% !important;
}

.el-pagination :deep(.el-select) {
  --el-select-height: var(--el-pagination-button-height) !important;
  --el-select-font-size: var(--el-pagination-font-size) !important;
  --el-select-border-radius: var(--el-pagination-border-radius) !important;
  
  font-size: var(--el-pagination-font-size);
  height: var(--el-pagination-button-height);
  line-height: var(--el-pagination-button-height);
}

/* 穿透修改新版 Select 的核心包裹层 */
.el-pagination :deep(.el-select__wrapper) {
  padding: 0 0.5rem; /* 8px 内边距 */
  box-sizing: border-box;
  min-height: var(--el-pagination-button-height) !important;
  height: var(--el-pagination-button-height) !important;
}

/* 穿透修改文本展示及占位符区域 */
.el-pagination :deep(.el-select__selection),
.el-pagination :deep(.el-select__placeholder) {
  font-size: var(--el-pagination-font-size);
  line-height: var(--el-pagination-button-height);
  display: inline-flex;
  align-items: center;
}

/* 新版下拉箭头容器响应式处理 */
.el-pagination :deep(.el-select__suffix) {
  display: inline-flex;
  align-items: center;
}

.el-pagination :deep(.el-select__caret) {
  font-size: 0.75rem !important; /* 12px */
  width: 0.75rem !important;
  height: 0.75rem !important;
  display: inline-flex;
  justify-content: center;
  align-items: center;
}

.el-pagination > :deep(span:not([class*='suffix'])),
.el-pagination > :deep(button) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.el-pagination :deep(.el-pagination__total) {
  margin-right: 0.75rem;
  font-weight: normal;
  color: var(--el-text-color-regular);
}

.el-pagination :deep(.el-pagination__sizes) {
  margin-right: 0.75rem;
  font-weight: normal;
  display: inline-flex;
  align-items: center;
  height: var(--el-pagination-button-height);
}

/* 限制新版 sizes 下拉框的总物理宽度 */
.el-pagination :deep(.el-pagination__sizes .el-select) {
  width: 6.875rem; /* 110px */
}

.el-pagination :deep(button) {
  border: none;
  padding: 0;
  background: var(--el-pagination-button-bg-color);
  color: var(--el-pagination-button-color);
  height: var(--el-pagination-button-height);
  width: var(--el-pagination-button-width);
  min-width: var(--el-pagination-button-width);
  cursor: pointer;
  box-sizing: border-box;
  transition: all 0.1s;
}

.el-pagination :deep(button:hover:not(:disabled)) {
  color: var(--el-pagination-hover-color);
}

.el-pagination :deep(button:disabled) {
  color: var(--el-disabled-text-color);
  background-color: var(--el-pagination-button-bg-color);
  cursor: not-allowed;
}

.el-pagination :deep(button .el-icon) {
  display: block;
  font-size: 0.75rem;
  font-weight: bold;
}

.el-pagination :deep(.el-pager) {
  user-select: none;
  list-style: none;
  display: inline-flex;
  align-items: center;
  padding: 0;
  margin: 0;
}

.el-pagination :deep(.el-pager li) {
  padding: 0 0.25rem;
  background: var(--el-pagination-button-bg-color);
  font-size: var(--el-pagination-font-size);
  min-width: var(--el-pagination-button-width);
  height: var(--el-pagination-button-height);
  line-height: var(--el-pagination-button-height);
  box-sizing: border-box;
  text-align: center;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.el-pagination :deep(.el-pager li:hover) {
  color: var(--el-pagination-hover-color);
}

.el-pagination :deep(.el-pager li.is-active) {
  color: var(--el-pagination-hover-color);
  cursor: default;
  font-weight: bold;
}

/* background 模式 */
.el-pagination.is-background :deep(.el-pager li:not(.is-disabled)) {
  border-radius: var(--el-pagination-border-radius);
  margin: 0 0.25rem;
}
.el-pagination.is-background :deep(.el-pager li:not(.is-disabled).is-active) {
  background-color: var(--el-color-primary);
  color: var(--el-color-white);
}
.el-pagination.is-background :deep(button:not(.is-disabled)) {
  border-radius: var(--el-pagination-border-radius);
  margin: 0 0.25rem;
}

.el-pagination :deep(.el-pagination__jumper) {
  margin-left: 0.75rem;
  font-weight: normal;
  color: var(--el-text-color-regular);
}

.el-pagination :deep(.el-pagination__editor.el-input) {
  width: 3.5rem;
  margin: 0 0.375rem;
}

.el-pagination :deep(.el-pagination__editor .el-input__inner) {
  text-align: center;
}

.el-pagination--small {
  --el-pagination-font-size: 0.75rem;       /* 12px */
  --el-pagination-button-width: 1.5rem;     /* 24px */
  --el-pagination-button-height: 1.5rem;    /* 24px */
  --el-pagination-line-height: 1.5rem;
}

.el-pagination--small :deep(.el-pager li) {
  min-width: var(--el-pagination-button-width);
  height: var(--el-pagination-button-height);
  line-height: var(--el-pagination-button-height);
  font-size: var(--el-pagination-font-size);
}

.el-pagination--small :deep(.el-pagination__sizes .el-select) {
  width: 6.25rem; /* 100px */
}

.el-pagination--small :deep(.el-pagination__editor.el-input) {
  width: 3rem;
}

/* ------------------------------ size: large ------------------------------ */
.el-pagination--large {
  --el-pagination-font-size: 1rem;          /* 16px */
  --el-pagination-button-width: 2.5rem;     /* 40px */
  --el-pagination-button-height: 2.5rem;    /* 40px */
  --el-pagination-line-height: 2.5rem;
}

.el-pagination--large :deep(.el-pager li) {
  min-width: var(--el-pagination-button-width);
  height: var(--el-pagination-button-height);
  line-height: var(--el-pagination-button-height);
  font-size: var(--el-pagination-font-size);
}

.el-pagination--large :deep(.el-pagination__sizes .el-select) {
  width: 7.5rem; /* 120px */
}

.el-pagination--large :deep(.el-pagination__editor.el-input) {
  width: 4rem;
}
</style>