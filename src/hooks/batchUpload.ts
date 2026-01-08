// src/services/upload.service.ts
import { delay } from '@/utils/index'
import { singleUploadFiles } from '@/hooks/useUpload'

export interface BatchUploadCallbacks {
  successAll(urls: string[]): void
  failAll(failedIndex: number, err: any): void
}

export class BatchUploadService {
  private singleUpload: ReturnType<typeof singleUploadFiles>['singleUpload']

  constructor() {
    this.singleUpload = singleUploadFiles().singleUpload
  }

  /**
   * 并行批量上传文件
   * @param filePaths 本地文件路径数组
   * @param callbacks 上传完成与失败回调
   */
  batchUploadParallel(filePaths: string[], callbacks: BatchUploadCallbacks) {
    const promises = filePaths.map(
      (path, idx) =>
        new Promise<{ idx: number; url: string }>((resolve, reject) => {
          this.singleUpload(path, {
            success(url) {
              resolve({ idx, url })
            },
            fail(err) {
              const error = new Error(`上传第 ${idx + 1} 张图片失败：${err}`)
              ;(error as any).idx = idx
              ;(error as any).originalError = err
              reject(error)
            },
          })
        }),
    )

    Promise.all(promises)
      .then((results) => {
        // 按原顺序返回 URL
        const urls = results.sort((a, b) => a.idx - b.idx).map((r) => r.url)
        callbacks.successAll(urls)
      })
      .catch((err: any) => {
        // catch 里拿到的是 reject 出来的 Error 对象
        callbacks.failAll(err.idx, err.originalError || err)
      })
  }

  /**
   * 返回 Promise 的单次上传方法
   * @param paths 本地文件路径数组
   * @param loadingTitle 上传时遮罩文字
   * @param errMsg 上传失败提示文字
   */
  async batchUploadPromise(
    paths: string[],
    loadingTitle = '上传中...',
    errMsg = '上传失败',
  ): Promise<string[]> {
    if (paths.length === 0) {
      return []
    }

    uni.showLoading({ title: loadingTitle, mask: true })
    // 防止 Loading 闪烁
    await delay(80)

    return new Promise((resolve, reject) => {
      this.batchUploadParallel(paths, {
        successAll(urls) {
          uni.hideLoading()
          resolve(urls)
        },
        failAll(failedIndex, error) {
          uni.hideLoading()
          uni.showToast({ title: errMsg, icon: 'error' })
          reject(error)
        },
      })
    })
  }
}
