<template>
  <div class="switchLayout">
    <el-switch v-bind="$attrs">
      <template v-for="(_, name) in $slots" :key="name" #[name]="scopedData">
        <slot :name="name" v-bind="scopedData"></slot>
      </template>
    </el-switch>
  </div>
</template>

<script lang="ts" setup></script>

<style scoped lang="scss">
.switchLayout {
  position: relative;
  display: inline-block;

  :deep(.el-switch) {
    --el-switch-on-color: #a8a8a8;
    --el-switch-off-color: #a8a8a8;
    --el-switch-border-color: transparent;
    @include size(2.75rem, 1.125rem);
    border-radius: 0.5625rem;
    box-shadow:
      0 0.125rem 0.25rem rgba(0, 0, 0, 0.08),
      0 0.0625rem 0.0625rem rgba(0, 0, 0, 0.04);
    position: relative;
    overflow: visible;

    &:hover {
      box-shadow:
        0 0.1875rem 0.375rem rgba(0, 0, 0, 0.1),
        0 0.0625rem 0.0625rem rgba(0, 0, 0, 0.05);
    }

    .el-switch__core {
      width: 2.75rem !important;
      height: 1.125rem !important;
      border-radius: 0.5625rem;
      border: none;
      position: relative;
      overflow: visible;
      background: #f0f2f5 !important;
    }

    .el-switch__action {
      width: 0.875rem;
      height: 0.875rem;
      border-radius: 50%;
      top: 0.125rem;
      left: 0.125rem;
      background: linear-gradient(135deg, #ffffff 0%, #e8eaed 100%);
      border: 0.0625rem solid #dcdfe6;
      box-shadow:
        0 0.125rem 0.1875rem rgba(0, 0, 0, 0.12),
        0 0.0625rem 0.0625rem rgba(0, 0, 0, 0.06);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
      .is-loading{
        color:blue
      }
    &.is-checked {
      .el-switch__action {
        left: calc(2.75rem - 0.875rem - 0.125rem);
        background: linear-gradient(135deg, #1bcfaa 0%, #10b981 100%);
        border: none;
        box-shadow:
          0 0.125rem 0.25rem rgba(16, 185, 129, 0.3),
          0 0.0625rem 0.0625rem rgba(16, 185, 129, 0.15);
      }

      &::before {
        opacity: 1;
      }

      &::after {
        opacity: 0;
      }
    }

    &:not(.is-checked) {
      &::before {
        opacity: 0;
      }

      &::after {
        opacity: 1;
      }
    }
  }
}

:deep(.el-switch__core .el-switch__inner-wrapper) {
  align-items: center;
  color: #a8a8a8;
  display: flex;
  font-size: 0.75rem;
  overflow: hidden;
  text-overflow: ellipsis;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
  white-space: nowrap;
}
</style>
