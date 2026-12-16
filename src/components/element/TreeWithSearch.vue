<template>
  <div class="tree_with_search_layout" :style="style">
    <NewInput v-model="filterText" class="responsive-input" placeholder="搜索已加载节点" clearable>
      <template #suffix>
        <img :src="search" alt="search" style="height: 1rem; margin-right: 0.5rem" />
      </template>
    </NewInput>

    <el-tree
      ref="searchTreeRef"
      :data="displayTreeData"
      :props="treeProps"
      :filter-node-method="filterNode"
      :show-checkbox="props.type === 1"
      :lazy="isLazyMode"
      :load="loadTreeNodes as any"
      node-key="id"
      highlight-current
      v-bind="treeAttrs"
      @node-click="handleTreeNodeClick"
      @check="handleTreeCheck"
    >
      <template v-if="props.type === 1" #default="{ node, data }">
        <div :class="`custom-tree-node custom-tree-node${node.level}`">
          <img
            v-if="node.level === 4 && data.status === 1"
            :src="offCem"
            alt="off"
            style="height: 1rem; margin-right: 0.5rem"
          />
          <img
            v-if="node.level === 4 && data.status === 2"
            :src="warnCem"
            alt="warn"
            style="height: 1rem; margin-right: 0.5rem"
          />
          <img
            v-if="node.level === 4 && data.status === 3"
            :src="onCem"
            alt="on"
            style="height: 1rem; margin-right: 0.5rem"
          />
          <img
            v-if="node.level === 1"
            :src="treeTop"
            alt="top"
            style="height: 1rem; margin-right: 0.5rem"
          />
          <span>{{ node.label }}</span>
        </div>
      </template>
      <template v-else #default="{ node }">
        <div :class="`custom-tree-node custom-tree-node${node.level}`">
          <img
            v-if="node.level === 1"
            :src="treeTop"
            alt="top"
            style="height: 1rem; margin-right: 0.5rem"
          />
          <span>{{ node.label }}</span>
        </div>
      </template>
    </el-tree>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref, useAttrs, watch, type CSSProperties } from "vue";
import { type FilterNodeMethodFunction, type TreeInstance, type TreeNodeData } from "element-plus";

type TreeLoadNode = TreeNodeData & {
  id: string | number;
  label: string;
  status?: number;
  disabled?: boolean;
  leaf?: boolean;
  children?: TreeLoadNode[];
};

type TreeLoadParams = {
  level: number;
  parentId: string | number | null;
  parentNode: TreeLoadNode | null;
  loadUrl?: string;
  extraParams?: Record<string, unknown>;
};

type LoadMethod = (params: TreeLoadParams) => Promise<TreeLoadNode[]>;
type RequestMethod = (url: string, params: TreeLoadParams) => Promise<TreeLoadNode[]>;

type Props = {
  style?: CSSProperties;
  type?: number;
  treeData?: TreeLoadNode[];
  treeProps?: Record<string, string>;
  loadMethod?: LoadMethod;
  loadUrl?: string;
  requestMethod?: RequestMethod;
  extraParams?: Record<string, unknown>;
};

const props = withDefaults(defineProps<Props>(), {
  style: () => ({ height: "100%" }),
  type: 1,
  treeData: () => [],
  treeProps: () => ({}),
  loadMethod: undefined,
  loadUrl: "",
  requestMethod: undefined,
  extraParams: () => ({}),
});

const emit = defineEmits<{
  (
    e: "node-click",
    data: TreeLoadNode,
    node?: unknown,
    instance?: unknown,
    event?: MouseEvent,
  ): void;
  (e: "check", data: TreeLoadNode, checkedInfo?: unknown): void;
}>();

const attrs = useAttrs();
const { getAssetsIcons } = useStaticAssets();
const search: string = getAssetsIcons("search");
const treeTop: string = getAssetsIcons("treeTop");
const offCem: string = getAssetsIcons("offCem");
const onCem: string = getAssetsIcons("onCem");
const warnCem: string = getAssetsIcons("warnCem");
const searchTreeRef = useTemplateRef<TreeInstance>("searchTreeRef");

const filterText = ref("");
const localTreeData = ref<TreeLoadNode[]>([]);

const isLazyMode = computed(() =>
  Boolean(props.loadMethod || (props.loadUrl && props.requestMethod)),
);

const attrTreeData = computed<TreeLoadNode[]>(() => {
  const data = (attrs.data ?? attrs["tree-data"]) as TreeLoadNode[] | undefined;
  return Array.isArray(data) ? normalizeNodes(data) : [];
});

const displayTreeData = computed(() => {
  if (isLazyMode.value) {
    return localTreeData.value;
  }
  if (props.treeData.length) {
    return normalizeNodes(props.treeData);
  }
  return attrTreeData.value;
});

const treeProps = computed(() => ({
  label: props.treeProps?.label ?? "label",
  children: props.treeProps?.children ?? "children",
  disabled: props.treeProps?.disabled ?? "disabled",
  isLeaf: props.treeProps?.isLeaf ?? "leaf",
}));

const labelKey = computed(() => treeProps.value.label);

const treeAttrs = computed(() => {
  const rest = { ...(attrs as Record<string, unknown>) };
  delete rest.data;
  delete rest["tree-data"];
  delete rest.style;
  delete rest.type;
  return rest;
});

const filterNode: FilterNodeMethodFunction = (value: string, data: TreeNodeData) => {
  if (!value) return true;
  const labelField = labelKey.value;
  return String((data as Record<string, unknown>)[labelField] ?? data.label ?? "").includes(value);
};

watch(filterText, (val) => {
  searchTreeRef.value?.filter(val);
});

watch(
  () => [props.treeData, attrs.data, attrs["tree-data"]],
  () => {
    if (!isLazyMode.value) {
      localTreeData.value = [];
    }
  },
  { deep: true },
);

function normalizeNodes(nodes: TreeNodeData[], prefix = "node"): TreeLoadNode[] {
  return nodes.map((item, index) => {
    const node = item as TreeLoadNode;
    const nextId = node.id ?? `${prefix}-${index}`;
    const children = node.children?.length
      ? normalizeNodes(node.children, String(nextId))
      : undefined;
    return {
      ...node,
      id: nextId,
      label: node.label ?? `节点${index + 1}`,
      leaf: typeof node.leaf === "boolean" ? node.leaf : !children?.length,
      children,
    };
  });
}

async function requestNodes(params: TreeLoadParams): Promise<TreeLoadNode[]> {
  if (props.loadMethod) {
    return normalizeNodes(await props.loadMethod(params), String(params.parentId ?? "root"));
  }

  if (props.loadUrl && props.requestMethod) {
    return normalizeNodes(
      await props.requestMethod(props.loadUrl, params),
      String(params.parentId ?? "root"),
    );
  }

  return [];
}

async function loadTreeNodes(
  node: { level: number; data?: TreeLoadNode },
  resolve: (data: TreeLoadNode[]) => void,
) {
  if (!isLazyMode.value) {
    resolve([]);
    return;
  }

  const parentNode = (node.data as TreeLoadNode | undefined) ?? null;
  const nextNodes = await requestNodes({
    level: node.level,
    parentId: parentNode?.id ?? null,
    parentNode,
    loadUrl: props.loadUrl || undefined,
    extraParams: props.extraParams,
  });

  if (node.level === 0) {
    localTreeData.value = nextNodes;
  }

  resolve(nextNodes);
}

function handleTreeNodeClick(
  data: TreeLoadNode,
  node?: unknown,
  instance?: unknown,
  event?: MouseEvent,
) {
  emit("node-click", data, node, instance, event);
}

function handleTreeCheck(data: TreeLoadNode, checkedInfo?: unknown) {
  emit("check", data, checkedInfo);
}

defineExpose({
  filter: (val: string) => {
    filterText.value = val ?? "";
    searchTreeRef.value?.filter(val);
  },
  getNode: (val: string | number) => searchTreeRef.value?.getNode(val),
  setCurrentKey: (val: string | number) => searchTreeRef.value?.setCurrentKey(val),
  updateKeyChildren: (val: string | number, val2: TreeLoadNode[]) =>
    searchTreeRef.value?.updateKeyChildren(val, val2),
});
</script>

<style scoped lang="scss">
.tree_with_search_layout {
  width: 100%;
  height: 100%;
  background: #fff;
  padding: 0.5rem;
  border-radius: 0.625rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  overflow: auto;
  --color: #282828;
  --hover-color: #009dff;
  --hover-bg: rgba(0, 157, 255, 0.1);
  --select-bg: rgba(0, 157, 255, 0.2);
}

.el-tree {
  --el-tree-node-content-height: 2.4rem;
  --el-tree-node-hover-bg-color: var(--el-fill-color-light);
  --el-tree-text-color: var(--el-text-color-regular);
  --el-tree-expand-icon-color: var(--el-text-color-placeholder);
  background: transparent;
  color: var(--color);
  cursor: default;
  font-size: var(--el-font-size-base);
  position: relative;

  .custom-tree-node {
    display: flex;
    align-items: center;
  }
}

:deep(.is-disabled) {
  display: none;
}
/* 隐藏根节点展开图标 */
//:deep(.el-tree-node[data-key="1"] > .el-tree-node__content > .el-tree-node__expand-icon) {
//  display: none;
//}

:deep(.el-tree--highlight-current .el-tree-node.is-current > .el-tree-node__content),
:deep(.el-tree-node:focus > .el-tree-node__content),
:deep(.el-tree-node__content:hover) {
  background-color: transparent;
  background: var(--hover-bg);
  color: var(--hover-color);
}

:deep(.is-current > .el-tree-node__content) {
  background-color: transparent;
  background: var(--select-bg) !important;
  color: var(--hover-color);
}

:deep(.el-tree-node__content) {
  --el-checkbox-height: var(--el-tree-node-content-height);
  align-items: center;
  cursor: pointer;
  display: flex;
  height: var(--el-tree-node-content-height);
  margin: 0.25rem 0;
}
</style>
