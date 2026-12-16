<template>
  <div class="timePickerLayout">
    <el-time-picker v-bind="$attrs">
      <template v-for="(_, name) in $slots" #[name]="scopedData">
        <slot :name="name" v-bind="scopedData"></slot>
      </template>
    </el-time-picker>
  </div>
</template>

<script lang="ts" setup></script>

<style lang="scss">
.timePickerLayout {
  .el-input__inner {
    height: 100% !important;
    font-size: 0.875rem !important;
  }
  .el-date-editor.el-input {
    height: 2rem !important;
  }
  .el-range-separator {
    font-size: 0.875rem !important;
    height: 100%;
    display: inline-flex;
    align-items: center;
  }
  .el-input__prefix,
  .el-input__suffix,
  .el-range__icon,
  .el-range__close-icon {
    display: inline-flex;
    align-items: center;
    height: 100% !important;
  }

  .el-input__icon,
  .el-range__icon,
  .el-range__close-icon {
    font-size: 0.875rem !important;
    width: 0.875rem !important;
    height: 0.875rem !important;
  }

  .el-date-editor--small {
    .el-date-editor.el-input {
      height: 1.5rem !important;
    }
    .el-input__inner,
    .el-range-input,
    .el-range-separator {
      font-size: 0.75rem !important; /* 12px */
    }

    .el-input__icon,
    .el-range__icon,
    .el-range__close-icon {
      font-size: 0.75rem !important;
      width: 0.75rem !important;
      height: 0.75rem !important;
    }
  }
  .el-date-editor--large {
    .el-date-editor.el-input {
      height: 2.5rem !important;
    }
    .el-input__inner,
    .el-range-input,
    .el-range-separator {
      font-size: 1rem !important; /* 16px */
    }

    .el-input__icon,
    .el-range__icon,
    .el-range__close-icon {
      font-size: 1rem !important;
      width: 1rem !important;
      height: 1rem !important;
    }
  }
}
</style>
