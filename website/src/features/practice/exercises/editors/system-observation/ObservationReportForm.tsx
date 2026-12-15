import { useId, type ReactNode } from "react";
import type { Locale } from "../../../../../i18n/locales.ts";
import type { ObservationReportFields } from "./report.ts";

type Fields = ObservationReportFields;
type Items = ReturnType<
  typeof import("./report.ts").validateObservationFields
>["items"];
type Props = {
  locale: Locale;
  report: Fields;
  validity: Items;
  edit: <K extends keyof Fields>(key: K, value: Fields[K]) => void;
};
type FieldProps = {
  label: string;
  keyName: keyof Fields;
  valid: boolean;
  limit: number;
  inputMode?: "decimal";
  help?: string;
  multiline?: boolean;
  children?: ReactNode;
};

const units = ["MB", "GB"] as const;

export function ObservationReportForm({
  locale,
  report,
  validity,
  edit,
}: Props) {
  const prefix = useId();
  const vi = locale === "vi";
  const label = (viet: string, eng: string) => (vi ? viet : eng);
  const error = label(
    "Kiểm tra định dạng và giới hạn của mục này.",
    "Check this item's format and limits.",
  );
  const required = label("Bắt buộc", "Required");
  const ui = ({
    label,
    keyName,
    valid,
    limit,
    inputMode,
    help,
    multiline,
    children,
  }: FieldProps) => {
    const id = prefix + "-" + keyName;
    const invalid = !!report[keyName] && !valid;
    const attributes = {
      id,
      value: report[keyName],
      required: true,
      maxLength: limit,
      className: "tl-input",
      "aria-invalid": invalid || undefined,
      "aria-describedby": help || invalid ? id + "-help" : undefined,
    };
    const onChange = (
      event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => edit(keyName, event.target.value);
    return (
      <div className="tl-form-field" key={keyName}>
        <label htmlFor={id}>
          {label} <span className="practice-optional-label">({required})</span>
        </label>
        {multiline ? (
          <textarea {...attributes} onChange={onChange} rows={3} />
        ) : (
          <input
            {...attributes}
            type="text"
            inputMode={inputMode}
            onChange={onChange}
          />
        )}
        {(help || invalid) && (
          <small id={id + "-help"}>
            {invalid ? `${error} ${help ?? ""}` : help}
          </small>
        )}
        {children}
      </div>
    );
  };
  const unit = (key: "ramUnit" | "storageUnit", name: string) => (
    <div className="tl-form-field">
      <label htmlFor={prefix + key}>{name}</label>
      <select
        id={prefix + key}
        className="tl-input"
        value={report[key]}
        onChange={(event) =>
          edit(key, event.target.value === "MB" ? "MB" : "GB")
        }
      >
        {units.map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
    </div>
  );
  const decimal = (
    name: string,
    keyName: "cpuPercent" | "ramUsed" | "ramTotal" | "storageFree",
    valid: boolean,
    help: string,
  ) =>
    ui({ label: name, keyName, valid, help, inputMode: "decimal", limit: 16 });
  return (
    <>
      <section className="practice-form-section">
        <h4>
          {label("Môi trường và tài nguyên", "Environment and resources")}
        </h4>
        <div className="practice-form-grid">
          {ui({
            label: label("Hệ điều hành", "Operating system"),
            keyName: "os",
            valid: validity.os,
            limit: 80,
            help: label(
              "Ghi tên và phiên bản nếu biết.",
              "Record the name and version if known.",
            ),
          })}
          {decimal(
            label("CPU đang dùng (%)", "CPU usage (%)"),
            "cpuPercent",
            validity.cpu,
            label(
              "0–100; tối đa hai chữ số thập phân.",
              "0–100; up to two decimal places.",
            ),
          )}
          {ui({
            label: label(
              "Thời điểm hoặc bối cảnh đo CPU",
              "CPU observation context",
            ),
            keyName: "cpuContext",
            valid: validity.cpu,
            limit: 120,
            help: label(
              "Ví dụ: lúc mở ảnh mẫu.",
              "For example: when opening the sample image.",
            ),
          })}
          {decimal(
            label("RAM đang dùng", "RAM in use"),
            "ramUsed",
            validity.ram,
            label("Không lớn hơn tổng RAM.", "Cannot exceed total RAM."),
          )}
          {decimal(
            label("Tổng RAM", "Total RAM"),
            "ramTotal",
            validity.ram,
            label(
              "Lớn hơn 0; dùng cùng đơn vị với RAM đang dùng.",
              "Above zero, in the same unit as RAM in use.",
            ),
          )}
          {unit("ramUnit", label("Đơn vị RAM", "RAM unit"))}
          {decimal(
            label("Dung lượng trống", "Free storage"),
            "storageFree",
            validity.storage,
            label(
              "0–1.000.000 theo đơn vị đã chọn.",
              "0–1,000,000 in the selected unit.",
            ),
          )}
          {unit("storageUnit", label("Đơn vị dung lượng", "Storage unit"))}
        </div>
      </section>
      <section className="practice-form-section">
        <h4>{label("Hành vi quan sát được", "Observed behavior")}</h4>
        {ui({
          label: label("Thao tác", "Action"),
          keyName: "action",
          valid: validity.action,
          limit: 240,
          multiline: true,
        })}
        {ui({
          label: label("Kết quả mong đợi", "Expected result"),
          keyName: "expected",
          valid: validity.expected,
          limit: 240,
          multiline: true,
        })}
        {ui({
          label: label("Kết quả thực tế", "Actual result"),
          keyName: "actual",
          valid: validity.actual,
          limit: 320,
          multiline: true,
          help: label(
            "Ghi điều đã xảy ra, kể cả khi không thấy vấn đề.",
            "Record what happened even if you observed no problem.",
          ),
        })}
      </section>
      <section className="practice-form-section">
        <h4>{label("Giả thuyết và bằng chứng", "Hypothesis and evidence")}</h4>
        {ui({
          label: label("Giả thuyết", "Hypothesis"),
          keyName: "hypothesis",
          valid: validity.hypothesis,
          limit: 240,
          multiline: true,
          help: label(
            "Có thể ghi “chưa đủ bằng chứng”.",
            "“Not enough evidence” is a valid answer.",
          ),
        })}
        {ui({
          label: label("Bằng chứng cần thêm", "Additional evidence needed"),
          keyName: "evidenceNeeded",
          valid: validity.evidenceNeeded,
          limit: 240,
          multiline: true,
        })}
      </section>
    </>
  );
}
