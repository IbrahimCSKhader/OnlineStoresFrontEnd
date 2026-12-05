import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, Button, FormControlLabel, Stack, Switch, TextField } from "@mui/material";
import api from "../../API/axiosInstance.js";

function Form({ storeId, sections }) {
  const [rule, setRule] = useState(sections.deliveryDiscount || { enabled: false, minimumOrder: 0, percentage: 0 });
  const cache = useQueryClient();
  const save = useMutation({ mutationFn: async () => {
    const endpoint = `/api/Store/${storeId}/sections-settings`;
    const latest = await api.get(endpoint);
    return api.put(endpoint, { ...latest, deliveryDiscount: rule });
  }, onSuccess: () => cache.invalidateQueries() });
  return <Stack spacing={2} className="owner-panel">
    <h2>خصم التوصيل</h2>
    <FormControlLabel label="تفعيل الخصم عند بلوغ حد الطلب" control={<Switch checked={rule.enabled === true} onChange={e => setRule({ ...rule, enabled: e.target.checked })} />} />
    <TextField label="الحد الأدنى للطلب (شيكل)" type="number" value={rule.minimumOrder ?? 0} onChange={e => setRule({ ...rule, minimumOrder: Number(e.target.value) })} slotProps={{ htmlInput: { min: 0, step: ".01" } }} />
    <TextField label="خصم سعر التوصيل (%)" type="number" value={rule.percentage ?? 0} onChange={e => setRule({ ...rule, percentage: Number(e.target.value) })} slotProps={{ htmlInput: { min: 0, max: 100, step: ".01" } }} />
    <Button variant="contained" disabled={save.isPending} onClick={() => save.mutate()}>حفظ خصم التوصيل</Button>
    {save.isSuccess && <Alert severity="success">تم حفظ خصم التوصيل</Alert>}
    {save.isError && <Alert severity="error">تعذر حفظ الإعدادات. تحقق من الحد الأدنى والنسبة.</Alert>}
  </Stack>;
}

export default function DeliveryDiscountSetting({ storeId }) {
  const query = useQuery({ queryKey: ["sections-settings", storeId], queryFn: () => api.get(`/api/Store/${storeId}/sections-settings`), enabled: !!storeId });
  if (!query.data) return null;
  return <Form key={storeId} storeId={storeId} sections={query.data} />;
}
