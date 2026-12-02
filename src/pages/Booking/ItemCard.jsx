// Replaces useCarFirstImage + CarCard from CarRentalDetail.jsx.
// Use it inside ProviderItemsList.jsx (your CarRentalDetail renamed).
import { useEffect, useState } from "react";
import { Card, CardMedia, CardContent, Typography } from "@mui/material";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export function useItemFirstImage(itemApi, itemId) {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    if (!itemId) return;
    fetch(`${API_BASE_URL}/api/v1/${itemApi}/${itemId}/images`)
      .then((r) => r.json())
      .then((ids) => ids?.length && setUrl(`${API_BASE_URL}/api/v1/${itemApi}/images/${ids[0]}`))
      .catch((e) => console.error("Image error:", e));
  }, [itemApi, itemId]);
  return url;
}

export default function ItemCard({ v, vertical, item, companyId, company, navigate, renderStars }) {
  const firstImage = useItemFirstImage(v.itemApi, item.id);
  return (
    <Card
      sx={{ cursor: "pointer" }}
      onClick={() =>
        navigate(`/customer/dashboard/services/${vertical}/${companyId}/${item.id}`, {
          state: { item, company },
        })
      }
    >
      <CardMedia component="img" height={250} image={firstImage || v.defaultImage} alt={item.title} />
      <CardContent>
        <Typography variant="h6" fontWeight="bold">{item.title}</Typography>
        <Typography variant="body2" color="text.secondary">{item.description}</Typography>
        <Typography sx={{ mt: 1 }}>Rating: {renderStars(item.rating)}</Typography>
        <Typography>{v.priceLabel}: ${item[v.priceField]}</Typography>
      </CardContent>
    </Card>
  );
}
