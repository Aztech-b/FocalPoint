import { extractPdfText } from "@/client/lib/extractPdfText";
import { useContext, useRef, useState } from "react";
import { TextContext } from "../App";
import { Button } from "./ui/button";
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "./ui/field";
import { Input } from "./ui/input";
import { Slider } from "./ui/slider";
import { Textarea } from "./ui/textarea";

export default function TextExtraction({ setState, speed, setSpeed }) {
  const textRef = useRef(null);
  const { setText } = useContext(TextContext);
  const [isExtracting, setIsExtracting] = useState(false);

  const handleGetText = e => {
    e.preventDefault();
    if (!textRef.current) return; // Guard against null ref

    setText(textRef.current.value);
    setState("play");
  };

  const handlePdfUpload = async e => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsExtracting(true);
    try {
      const extracted = await extractPdfText(file);

      if (textRef.current) {
        textRef.current.value = extracted;
      }
      setText(extracted);
    } catch (err) {
      console.error("Failed to extract PDF text:", err);
    } finally {
      setIsExtracting(false);
    }
  };

  return (
    <div>
      <FieldSet>
        <FieldLegend>Text to read</FieldLegend>
        <FieldDescription>Paste the text to read, or extract from pdf(beta)</FieldDescription>
        <FieldGroup className={"flex flex-row"}>
          <Field>
            <FieldLabel>Paste the string</FieldLabel>
            <Textarea
              ref={textRef}
              rows={"8"}
              className="h-40 max-h-40 field-sizing-fixed overflow-y-auto resize-none"
            ></Textarea>
          </Field>
          <Field>
            <FieldLabel>Upload the PDF</FieldLabel>
            <Input type={"file"} accept="application/pdf" disabled={isExtracting} onChange={handlePdfUpload}></Input>
          </Field>
        </FieldGroup>
        <div className="flex justify-between">
          <FieldLabel>Delay</FieldLabel>
          {speed} ms
        </div>
        <Slider max={600} step={20} value={speed} onValueChange={value => setSpeed(value)}></Slider>
        <Button size="lg" onClick={handleGetText}>
          Read
        </Button>
      </FieldSet>
    </div>
  );
}
