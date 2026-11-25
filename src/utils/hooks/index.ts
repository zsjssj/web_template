import { dayjs } from 'element-plus';
export * from './useElementPlus';

/**
 * 获取静态资源：如图片，图标等。半静态资源路径
 * @param path 资源路径，位于src/assets/icons或src/assets/images下，不需要写前缀和后缀，如：getAssetsIcons('icon-name')，getAssetsImages('image-name')
 * @returns 资源的URL地址
 * @example
 * const { getAssetsIcons, getAssetsImages } = useStaticAssets();
 */
export function useStaticAssets() {
  function getAssetsIcons(path: string) {
    return new URL(`../../assets/icons/${path}.png`, import.meta.url).href;
  }
  function getAssetsImages(path: string) {
    return new URL(`../../assets/images/${path}.png`, import.meta.url).href;
  }
  return { getAssetsIcons, getAssetsImages };
}

const list = ['今日', '昨日', '本周', '本月', '今年'] as const;
type type_shortcuts = typeof list;
type type_shortcut = type_shortcuts[number];
/**
 * 生成时间快捷选项列表，包含今日、昨日、本周、本月、今年等选项，每个选项对应一个时间范围，适用于日期选择组件的快捷选项。
 * @param data 需要生成的快捷选项列表
 * @returns 快捷选项列表，每个选项包含文本和对应的时间范围
 */
export function useGetShortcuts(data: type_shortcut[]) {
  let list = data.map((item: type_shortcut) => {
    let timeValue: [Date, Date] = [new Date(), new Date()];
    switch (item) {
      case '今日': {
        const end = dayjs().toDate();
        const start = dayjs().startOf('d').toDate();
        timeValue = [start, end];
        break;
      }
      case '昨日': {
        const end = dayjs().subtract(1, 'day').endOf('day').toDate();
        const start = dayjs().subtract(1, 'day').startOf('day').toDate();
        timeValue = [start, end];
        break;
      }
      case '本周': {
        const end = dayjs().toDate();
        const start = dayjs().startOf('week').toDate();
        timeValue = [start, end];
        break;
      }
      case '本月': {
        const end = dayjs().toDate();
        const start = dayjs().startOf('month').toDate();
        timeValue = [start, end];
        break;
      }
      case '今年': {
        const end = dayjs().toDate();
        const start = dayjs().startOf('year').toDate();
        timeValue = [start, end];
        break;
      }
    }
    return { text: item, value: () => timeValue };
  });
  return list;
}

/**
 * 生成随机字符串，长度为length，包含大小写字母和数字
 * @param length 随机字符串的长度，必须为正整数
 * @returns 生成的随机字符串
 */
export const useGenerateRandomString = (length: number): string => {
  let result: string = '';
  let characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let charactersLength = characters.length;
  for (let i = 0; i < Number(length); i++) {
    result += characters.charAt(Math.floor(Math.random() * charactersLength));
  }
  return result;
};
