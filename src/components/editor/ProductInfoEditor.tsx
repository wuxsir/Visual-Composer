/**
 * ProductInfoEditor
 * 对应 ARCHITECTURE.md 第 6 节、第 56 节
 *
 * 产品信息编辑：名称、类目、数量、标识保持策略等。
 * 这些信息会进入 Specification 的 SUBJECT / PRODUCT 段。
 */

import { useDesignStore } from "@/store";
import { Section } from "@/components/common";
import { productCategoryGroups, getSubcategories } from "@/data/product-categories";

const PRODUCT_CATEGORIES = productCategoryGroups.map((g) => ({
  value: g.id,
  label: g.label,
}));

export function ProductInfoEditor() {
  const product = useDesignStore((s) => s.product);
  const setProduct = useDesignStore((s) => s.setProduct);
  const meta = useDesignStore((s) => s.meta);
  const setMeta = useDesignStore((s) => s.setMeta);

  return (
    <Section title="产品信息" description="产品主体信息与视觉优先级">
      <div className="space-y-3">
        <div className="space-y-1">
          <label className="vc-label">产品名称</label>
          <input
            type="text"
            value={product.name}
            onChange={(e) => setProduct({ name: e.target.value })}
            placeholder="例如：丝绒香水 50ml"
            className="vc-input"
          />
        </div>

        <div className="space-y-1">
          <label className="vc-label">产品类目</label>
          <select
            value={product.category}
            onChange={(e) => {
              const newCategory = e.target.value;
              const subs = getSubcategories(newCategory);
              setProduct({
                category: newCategory,
                subcategory: subs[0]?.id ?? "",
              });
            }}
            className="vc-input"
          >
            {PRODUCT_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="vc-label">产品子品类</label>
          <select
            value={product.subcategory ?? ""}
            onChange={(e) => setProduct({ subcategory: e.target.value })}
            className="vc-input"
          >
            {getSubcategories(product.category).map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <label className="vc-label">产品数量</label>
            <input
              type="number"
              min={1}
              max={10}
              value={product.count}
              onChange={(e) => setProduct({ count: Math.max(1, Number(e.target.value)) })}
              className="vc-input"
            />
          </div>
          <div className="space-y-1">
            <label className="vc-label">标识保持</label>
            <select
              value={product.identityPreservation}
              onChange={(e) =>
                setProduct({
                  identityPreservation: e.target.value as "strict" | "loose" | "none",
                })
              }
              className="vc-input"
            >
              <option value="strict">严格保持</option>
              <option value="loose">宽松</option>
              <option value="none">不限制</option>
            </select>
          </div>
        </div>

        <div className="space-y-1">
          <label className="vc-label">视觉优先级</label>
          <select
            value={meta.visualPriority}
            onChange={(e) =>
              setMeta({
                visualPriority: e.target.value as typeof meta.visualPriority,
              })
            }
            className="vc-input"
          >
            <option value="product-first">产品优先</option>
            <option value="atmosphere-first">氛围优先</option>
            <option value="composition-first">构图优先</option>
            <option value="balanced">均衡</option>
          </select>
        </div>

        <div className="space-y-1">
          <label className="vc-label">目标模型</label>
          <select
            value={meta.targetModel}
            onChange={(e) => setMeta({ targetModel: e.target.value })}
            className="vc-input"
          >
            <option value="generic">通用</option>
            <option value="flux">Flux</option>
            <option value="sdxl">SDXL</option>
            <option value="midjourney">Midjourney</option>
            <option value="imagen">Imagen</option>
            <option value="other">其他</option>
          </select>
        </div>
      </div>
    </Section>
  );
}
