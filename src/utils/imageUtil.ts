/**
 * 업로드 허용 이미지 확장자
 */
const IMAGE_EXTS = [
  "apng",
  "avif",
  "gif",
  "jpg",
  "jpeg",
  "jfif",
  "pjpeg",
  "pjp",
  "png",
  "svg",
  "webp",
] as const;

type TImageExt = (typeof IMAGE_EXTS)[number];

export default class imageUtil {
  /**
   * 업로드 허용 이미지 확장자 목록
   */
  static readonly IMAGE_EXTS = IMAGE_EXTS;

  /**
   * 허용된 확장자면 소문자로 반환 (아니면 null)
   */
  static toImageExt = (value: unknown): TImageExt | null => {
    if (typeof value !== "string") return null;
    const ext = value.trim().toLowerCase().replace(/^\./, "");
    return (IMAGE_EXTS as readonly string[]).includes(ext) ? (ext as TImageExt) : null;
  }

  /**
   * 이미지 Content-Type 여부
   */
  static isImageContentType = (value: unknown): value is string => {
    return typeof value === "string" && /^image\/[a-z0-9.+-]+$/i.test(value);
  }

  /**
   * 유저 프로필 이미지 S3 key (확장자 제외 prefix)
   */
  static getProfileImgKeyPrefix = (userNo: number): string => {
    return `fonts-archive-user-${userNo}-profile-img.`;
  }
}
