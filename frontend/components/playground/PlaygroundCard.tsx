"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { verifyPAN, verifyGST } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ResultView } from "@/components/playground/ResultView";
import { cn } from "@/lib/utils";
import { KeyRound, Upload, X, FileImage } from "lucide-react";

type DocType = "PAN" | "GST";
type Mode = "text" | "image";

export function PlaygroundCard() {
  const [docType, setDocType] = useState<DocType>("PAN");
  const [mode, setMode] = useState<Mode>("text");
  const [apiKey, setApiKey] = useState("");
  const [panNumber, setPanNumber] = useState("");
  const [name, setName] = useState("");
  const [gstin, setGstin] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!apiKey.trim()) {
      toast.error("Enter your API key first.");
      return;
    }
    if (mode === "text" && docType === "PAN" && !panNumber.trim()) {
      toast.error("Enter a PAN number.");
      return;
    }
    if (mode === "text" && docType === "GST" && !gstin.trim()) {
      toast.error("Enter a GSTIN.");
      return;
    }
    if (mode === "image" && !image) {
      toast.error("Upload an image.");
      return;
    }

    setLoading(true);
    setResult(null);
    try {
      const data =
        docType === "PAN"
          ? await verifyPAN(apiKey, {
              panNumber: mode === "text" ? panNumber : undefined,
              name: name || undefined,
              image: mode === "image" ? image! : undefined,
            })
          : await verifyGST(apiKey, {
              gstin: mode === "text" ? gstin : undefined,
              businessName: businessName || undefined,
              image: mode === "image" ? image! : undefined,
            });
      setResult(data);
      if (data.detail) toast.error(data.detail);
      else toast.success(`Verdict: ${data.verdict}`);
    } catch (err) {
      toast.error("Request failed. Is the API running?");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div id="playground" className="grid lg:grid-cols-2 gap-6">
      <form onSubmit={handleSubmit} className="card-elevated p-6 space-y-5">
        {/* Doc type tabs */}
        <div className="flex gap-1 p-1 bg-base rounded-lg border border-border w-fit">
          {(["PAN", "GST"] as DocType[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setDocType(t);
                setResult(null);
              }}
              className={cn(
                "px-4 py-1.5 rounded-md text-sm font-medium transition-all",
                docType === t
                  ? "bg-accent text-white shadow-accent-sm"
                  : "text-fg-dim hover:text-fg"
              )}
            >
              {t}
            </button>
          ))}
        </div>

        <div>
          <label className="label mb-1.5 block">API Key</label>
          <div className="relative">
            <KeyRound className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <Input
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="kyc_••••••••••••••••••••••••"
              className="pl-10"
            />
          </div>
        </div>

        {/* mode toggle */}
        <div className="flex gap-1 p-1 bg-base rounded-lg border border-border w-fit">
          {(["text", "image"] as Mode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={cn(
                "px-4 py-1.5 rounded-md text-xs font-medium uppercase tracking-wide transition-all",
                mode === m ? "bg-elevated text-fg border border-border-strong" : "text-muted hover:text-fg-dim"
              )}
            >
              {m === "text" ? "Enter number" : "Upload image"}
            </button>
          ))}
        </div>

        {mode === "text" && docType === "PAN" && (
          <>
            <div>
              <label className="label mb-1.5 block">PAN Number</label>
              <Input
                value={panNumber}
                onChange={(e) => setPanNumber(e.target.value.toUpperCase())}
                placeholder="ABCDE1234F"
                maxLength={10}
              />
            </div>
            <div>
              <label className="label mb-1.5 block">Name (optional)</label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="As per PAN card" />
            </div>
          </>
        )}

        {mode === "text" && docType === "GST" && (
          <>
            <div>
              <label className="label mb-1.5 block">GSTIN</label>
              <Input
                value={gstin}
                onChange={(e) => setGstin(e.target.value.toUpperCase())}
                placeholder="27ABCDE1234F1Z5"
                maxLength={15}
              />
            </div>
            <div>
              <label className="label mb-1.5 block">Business Name (optional)</label>
              <Input
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Registered business name"
              />
            </div>
          </>
        )}

        {mode === "image" && (
          <div>
            <label className="label mb-1.5 block">
              {docType} Document Image
            </label>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => setImage(e.target.files?.[0] ?? null)}
            />
            {!image ? (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="w-full border-2 border-dashed border-border rounded-lg py-8 flex flex-col items-center gap-2 text-muted hover:border-accent/40 hover:text-fg-dim transition-colors"
              >
                <Upload className="w-6 h-6" />
                <span className="text-sm">Click to upload — PNG, JPG up to 10MB</span>
              </button>
            ) : (
              <div className="flex items-center justify-between border border-border rounded-lg px-4 py-3 bg-base">
                <div className="flex items-center gap-2 text-sm text-fg-dim">
                  <FileImage className="w-4 h-4 text-accent" />
                  {image.name}
                </div>
                <button type="button" onClick={() => setImage(null)} className="text-muted hover:text-danger">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}

        <Button type="submit" loading={loading} className="w-full">
          Verify {docType}
        </Button>
      </form>

      <div>
        {result ? (
          <ResultView result={result} />
        ) : (
          <div className="card p-6 h-full flex flex-col items-center justify-center text-center gap-2 min-h-[280px]">
            <div className="w-10 h-10 rounded-full bg-elevated border border-border flex items-center justify-center mb-1">
              <KeyRound className="w-4.5 h-4.5 text-muted" />
            </div>
            <p className="text-sm text-muted max-w-[220px]">
              Results will appear here after you submit a verification request.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
