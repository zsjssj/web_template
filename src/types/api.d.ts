declare namespace Api {
  interface Res<T> {
    code?: number;
    msg?: string;
    message?: string;
    data: T;
  }

  interface ResPage<T> {
    list: T[];
    total: number;
    page: number;
    size: number;
  }
}
