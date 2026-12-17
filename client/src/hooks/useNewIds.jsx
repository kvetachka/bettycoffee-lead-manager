import { useEffect, useRef, useState } from "react";

export function useNewIds(
  items,
  getId = (item) => item?.id ?? item?._id ?? item?.lead_id,
  duration = 4000
) {
  const [newIds, setNewIds] = useState(() => new Set());
  const seenRef = useRef(null);

  useEffect(() => {
    const ids = items
      .map((item) => {
        const val = getId(item);
        return val != null ? String(val) : "";
      })
      .filter(Boolean);

    if (!seenRef.current) {
      seenRef.current = new Set(ids);
      return;
    }

    const added = ids.filter((id) => !seenRef.current.has(id));
    ids.forEach((id) => seenRef.current.add(id));

    if (!added.length) return;

    setNewIds((prev) => {
      const next = new Set(prev);
      added.forEach((id) => next.add(id));
      return next;
    });

    added.forEach((id) => {
      setTimeout(() => {
        setNewIds((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
      }, duration);
    });
  }, [items, getId, duration]);

  return newIds;
}