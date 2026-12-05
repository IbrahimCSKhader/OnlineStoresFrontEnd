import { useState } from "react";
import { Alert, Button, FormControlLabel, MenuItem, Stack, Switch, TextField } from "@mui/material";
import api from "../../API/axiosInstance.js";
import { resolveAssetUrl } from "../../utils/assetUrl.js";

const languages = [["A", "العربية"], ["E", "الإنجليزية"], ["I", "العبرية"]];
const iconOptions = [["info", "معلومات"], ["delivery", "توصيل"], ["returns", "استرجاع"], ["payment", "دفع"], ["privacy", "خصوصية"], ["support", "دعم"], ["quality", "جودة"]];

export default function StoreExtrasEditor({ draft, change, endpoint, onUploadingChange }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const policy = draft.policies || { enabled: false, introduction: {}, items: [] };
  const delivery = draft.deliveryDiscount || { enabled: false, minimumOrder: 0, percentage: 0 };
  const editPolicy = (key, value) => change("policies", { ...policy, [key]: value });
  const editItem = (index, key, value) => editPolicy("items", (policy.items || []).map((item, i) => i === index ? { ...item, [key]: value } : item));
  const upload = async (files, onUrl) => {
    setError(""); setUploading(true); onUploadingChange?.(true);
    try {
      for (const file of files) {
        const body = new FormData(); body.append("image", file);
        const response = await api.post(`${endpoint}/images`, body, { headers: { "Content-Type": "multipart/form-data" } });
        onUrl(response.url);
      }
    } catch { setError("تعذر رفع الصورة. اختر JPG أو PNG أو WebP بحجم أقل من 6 ميغابايت."); }
    finally { setUploading(false); onUploadingChange?.(false); }
  };
  return <Stack spacing={2.5}>
    <h3>صور متحركة تحت الغلاف</h3>
    <p>أضف صور المتجر ورتبها. عند إزالة جميع الصور يختفي القسم تلقائياً.</p>
    <Button component="label" disabled={uploading || (draft.carouselImages || []).length >= 12}>إضافة صور للمعرض<input hidden type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={e => { upload(Array.from(e.target.files).slice(0, 12 - (draft.carouselImages || []).length), url => change("carouselImages", current => [...(current.carouselImages || []), url])); e.target.value = ""; }} /></Button>
    <div className="offer-gallery__thumbs">{(draft.carouselImages || []).map((url, index) => <div key={`${url}-${index}`}><img src={url.startsWith("/store-branding/") ? url : resolveAssetUrl(url)} alt="" /><Button disabled={index === 0} onClick={() => { const images = [...draft.carouselImages]; [images[index - 1], images[index]] = [images[index], images[index - 1]]; change("carouselImages", images); }}>تقديم</Button><Button disabled={index === draft.carouselImages.length - 1} onClick={() => { const images = [...draft.carouselImages]; [images[index], images[index + 1]] = [images[index + 1], images[index]]; change("carouselImages", images); }}>تأخير</Button><Button onClick={() => change("carouselImages", (draft.carouselImages || []).filter((_, i) => i !== index))}>إزالة</Button></div>)}</div>
    <h3>خصم التوصيل</h3>
    <FormControlLabel label="تفعيل خصم التوصيل" control={<Switch checked={delivery.enabled === true} onChange={e => change("deliveryDiscount", { ...delivery, enabled: e.target.checked })} />} />
    <TextField label="الحد الأدنى للطلب (شيكل)" type="number" value={delivery.minimumOrder ?? 0} onChange={e => change("deliveryDiscount", { ...delivery, minimumOrder: Number(e.target.value) })} slotProps={{ htmlInput: { min: 0, step: ".01" } }} />
    <TextField label="نسبة الخصم على سعر التوصيل (%)" type="number" value={delivery.percentage ?? 0} onChange={e => change("deliveryDiscount", { ...delivery, percentage: Number(e.target.value) })} slotProps={{ htmlInput: { min: 0, max: 100, step: ".01" } }} />
    <h3>سياسات المتجر</h3>
    <FormControlLabel label="إظهار صفحة سياسات المتجر" control={<Switch checked={policy.enabled === true} onChange={e => editPolicy("enabled", e.target.checked)} />} />
    {languages.map(([code, label]) => <TextField key={code} multiline minRows={2} label={`مقدمة السياسات — ${label}`} value={policy.introduction?.[code] || ""} inputProps={{ maxLength: 2000 }} onChange={e => editPolicy("introduction", { ...policy.introduction, [code]: e.target.value })} />)}
    {(policy.items || []).map((item, index) => <Stack key={index} spacing={2} sx={{ p: 2, border: 1, borderColor: "divider", borderRadius: 2 }}>
      <TextField select label="أيقونة النقطة" value={item.icon || "info"} onChange={e => editItem(index, "icon", e.target.value)}>{iconOptions.map(([key, label]) => <MenuItem key={key} value={key}>{label}</MenuItem>)}</TextField>
      {languages.map(([code, label]) => <Stack key={code} spacing={1}><TextField label={`عنوان النقطة — ${label}`} value={item.title?.[code] || ""} inputProps={{ maxLength: 180 }} onChange={e => editItem(index, "title", { ...item.title, [code]: e.target.value })} /><TextField multiline minRows={2} label={`وصف النقطة — ${label}`} value={item.description?.[code] || ""} inputProps={{ maxLength: 2000 }} onChange={e => editItem(index, "description", { ...item.description, [code]: e.target.value })} /></Stack>)}
      {item.image && <img src={resolveAssetUrl(item.image)} alt="" style={{ maxWidth: 220, borderRadius: 12 }} />}
      <Button component="label" disabled={uploading}>رفع صورة للنقطة<input hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={e => { upload(Array.from(e.target.files), url => editItem(index, "image", url)); e.target.value = ""; }} /></Button>
      {item.image && <Button onClick={() => editItem(index, "image", null)}>إزالة الصورة</Button>}
      <Button color="error" onClick={() => editPolicy("items", policy.items.filter((_, i) => i !== index))}>حذف النقطة</Button>
    </Stack>)}
    <Button disabled={(policy.items || []).length >= 30} onClick={() => editPolicy("items", [...(policy.items || []), { icon: "info", title: {}, description: {}, image: null }])}>إضافة نقطة سياسة</Button>
    {error && <Alert severity="error">{error}</Alert>}
  </Stack>;
}
