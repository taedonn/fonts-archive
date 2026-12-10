"use client";

interface IProps {
  onkeyup?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  id: string;
  placeholder?: string;
  marginTop?: number;
  value?: string;
  color?: string;
}

export default function SearchInput(props: IProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const {
    onkeyup = () => {},
    id,
    placeholder = "",
    marginTop = 0,
    value = "",
    color = "",
  } = props;

  return (
    <input
      onKeyUp={onkeyup}
      type="text"
      id={id}
      placeholder={placeholder}
      style={{ marginTop: marginTop + "rem" }}
      defaultValue={value}
      className={`${
        color === ""
          ? "bg-theme-e dark:bg-theme-d-4"
          : "bg-theme-f dark:bg-theme-d-3"
      } w-80 px-3.5 py-3 text-base rounded-lg border-2 border-transparent focus:border-theme-h-1 focus:dark:border-theme-f-8 text-theme-2 dark:text-theme-w placeholder:text-theme-5 dark:placeholder:text-theme-d-c`}
    />
  );
}
