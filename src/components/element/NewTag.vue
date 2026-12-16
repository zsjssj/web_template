<template>
  <el-tag v-bind="$attrs">
    <template v-for="(_, name) in $slots" #[name]>
      <slot :name="name" />
    </template>
  </el-tag>
</template>

<script lang="ts" setup></script>

<style scoped>
.el-tag {
  --el-tag-font-size: 0.75rem;     /* 12px */
  --el-tag-border-radius: 0.25rem;  /* 4px */
  --el-tag-padding: 0 0.5rem;       /* 0 8px */
  --el-tag-icon-size: 0.875rem;     /* 14px */

  background-color: var(--el-tag-bg-color);
  border-color: var(--el-tag-border-color);
  color: var(--el-tag-text-color);
  display: inline-flex;
  justify-content: center;
  align-items: center;
  height: auto;
  padding: var(--el-tag-padding);
  font-size: var(--el-tag-font-size);
  line-height: 1;
  border-width: 0.0625rem; /* 1px */
  border-style: solid;
  border-radius: var(--el-tag-border-radius);
  box-sizing: border-box;
  white-space: nowrap;
  vertical-align: middle;
}

/* 图标及后代间距 */
.el-tag :deep(.el-icon) {
  border-radius: 50%;
  text-align: center;
  position: relative;
  cursor: pointer;
  font-size: var(--el-tag-icon-size);
  height: var(--el-tag-icon-size);
  width: var(--el-tag-icon-size);
  transition: all 0.3s cubic-bezier(0.55, 0, 0.1, 1);
}

.el-tag :deep(.el-icon-left) {
  margin-right: 0.25rem; /* 4px */
}

.el-tag :deep(.el-icon-right) {
  margin-left: 0.25rem; /* 4px */
}

/* 关闭按钮样式复写 */
.el-tag :deep(.el-tag__close) {
  color: var(--el-tag-text-color);
  margin-left: 0.25rem; /* 4px */
}

.el-tag :deep(.el-tag__close:hover) {
  color: var(--el-color-white);
  background-color: var(--el-tag-hover-color);
}

/* 圆角样式扩展 */
.el-tag.is-round {
  border-radius: 6.25rem; /* 100px */
}

/* ------------------------------ size: large ------------------------------ */
.el-tag--large {
  --el-tag-font-size: 0.875rem;    /* 14px */
  --el-tag-border-radius: 0.25rem;  /* 4px */
  --el-tag-padding: 0 0.625rem;     /* 0 10px */
  --el-tag-icon-size: 1rem;         /* 16px */
}

.el-tag--large :deep(.el-tag__close) {
  margin-left: 0.375rem; /* 6px */
}

/* ------------------------------ size: small ------------------------------ */
.el-tag--small {
  --el-tag-font-size: 0.75rem;     /* 12px */
  --el-tag-border-radius: 0.125rem; /* 2px */
  --el-tag-padding: 0 0.375rem;     /* 0 6px */
  --el-tag-icon-size: 0.75rem;      /* 12px */
}

.el-tag--small :deep(.el-tag__close) {
  margin-left: 0.125rem; /* 2px */
  transform: scale(0.85);
}

/* ----------------------------- type: primary ----------------------------- */
.el-tag--primary {
  --el-tag-bg-color: var(--el-color-primary-light-9);
  --el-tag-border-color: var(--el-color-primary-light-8);
  --el-tag-text-color: var(--el-color-primary);
  --el-tag-hover-color: var(--el-color-primary);
}
.el-tag--primary.is-dark {
  --el-tag-bg-color: var(--el-color-primary);
  --el-tag-border-color: var(--el-color-primary);
  --el-tag-text-color: var(--el-color-white);
  --el-tag-hover-color: var(--el-color-primary-light-3);
}
.el-tag--primary.is-plain {
  --el-tag-bg-color: var(--el-fill-color-blank);
  --el-tag-border-color: var(--el-color-primary-light-5);
  --el-tag-text-color: var(--el-color-primary);
  --el-tag-hover-color: var(--el-color-primary);
}

/* ----------------------------- type: success ----------------------------- */
.el-tag--success {
  --el-tag-bg-color: var(--el-color-success-light-9);
  --el-tag-border-color: var(--el-color-success-light-8);
  --el-tag-text-color: var(--el-color-success);
  --el-tag-hover-color: var(--el-color-success);
}
.el-tag--success.is-dark {
  --el-tag-bg-color: var(--el-color-success);
  --el-tag-border-color: var(--el-color-success);
  --el-tag-text-color: var(--el-color-white);
  --el-tag-hover-color: var(--el-color-success-light-3);
}
.el-tag--success.is-plain {
  --el-tag-bg-color: var(--el-fill-color-blank);
  --el-tag-border-color: var(--el-color-success-light-5);
  --el-tag-text-color: var(--el-color-success);
  --el-tag-hover-color: var(--el-color-success);
}

/* ----------------------------- type: warning ----------------------------- */
.el-tag--warning {
  --el-tag-bg-color: var(--el-color-warning-light-9);
  --el-tag-border-color: var(--el-color-warning-light-8);
  --el-tag-text-color: var(--el-color-warning);
  --el-tag-hover-color: var(--el-color-warning);
}
.el-tag--warning.is-dark {
  --el-tag-bg-color: var(--el-color-warning);
  --el-tag-border-color: var(--el-color-warning);
  --el-tag-text-color: var(--el-color-white);
  --el-tag-hover-color: var(--el-color-warning-light-3);
}
.el-tag--warning.is-plain {
  --el-tag-bg-color: var(--el-fill-color-blank);
  --el-tag-border-color: var(--el-color-warning-light-5);
  --el-tag-text-color: var(--el-color-warning);
  --el-tag-hover-color: var(--el-color-warning);
}

/* ------------------------------ type: danger ------------------------------ */
.el-tag--danger {
  --el-tag-bg-color: var(--el-color-danger-light-9);
  --el-tag-border-color: var(--el-color-danger-light-8);
  --el-tag-text-color: var(--el-color-danger);
  --el-tag-hover-color: var(--el-color-danger);
}
.el-tag--danger.is-dark {
  --el-tag-bg-color: var(--el-color-danger);
  --el-tag-border-color: var(--el-color-danger);
  --el-tag-text-color: var(--el-color-white);
  --el-tag-hover-color: var(--el-color-danger-light-3);
}
.el-tag--danger.is-plain {
  --el-tag-bg-color: var(--el-fill-color-blank);
  --el-tag-border-color: var(--el-color-danger-light-5);
  --el-tag-text-color: var(--el-color-danger);
  --el-tag-hover-color: var(--el-color-danger);
}

/* ------------------------------- type: info ------------------------------- */
.el-tag--info {
  --el-tag-bg-color: var(--el-color-info-light-9);
  --el-tag-border-color: var(--el-color-info-light-8);
  --el-tag-text-color: var(--el-color-info);
  --el-tag-hover-color: var(--el-color-info);
}
.el-tag--info.is-dark {
  --el-tag-bg-color: var(--el-color-info);
  --el-tag-border-color: var(--el-color-info);
  --el-tag-text-color: var(--el-color-white);
  --el-tag-hover-color: var(--el-color-info-light-3);
}
.el-tag--info.is-plain {
  --el-tag-bg-color: var(--el-fill-color-blank);
  --el-tag-border-color: var(--el-color-info-light-5);
  --el-tag-text-color: var(--el-color-info);
  --el-tag-hover-color: var(--el-color-info);
}
</style>