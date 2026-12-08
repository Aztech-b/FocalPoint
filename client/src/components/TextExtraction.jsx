import { useContext, useRef, useState } from "react";
import { TextContext } from "../App";
import backData from "../assets/data.json";
import { Button } from "./ui/button";
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "./ui/field";
import { Input } from "./ui/input";
import { Slider } from "./ui/slider";
import { Textarea } from "./ui/textarea";

export default function TextExtraction({ setState, speed, setSpeed }) {
  const textRef = useRef(null);
  const { setText } = useContext(TextContext);
  const [isExtracting, setIsExtracting] = useState(false);
  const [file, setFile] = useState(null);
  const [extractedText, setExtractedText] = useState("");

  const handlePdfUpload = async e => {
    e.preventDefault();
    if (!file) return;
    const formData = new FormData();
    formData.append("book", file);

    const res = await fetch(backData.backend + "extract", {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      const errData = await res.json();
      throw new Error(errData.error || "Upload failed");
    }

    const data = await res.json();
    setExtractedText(data);
  };

  return (
    <div>
      <form onSubmit={handlePdfUpload}>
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
              <Input
                type={"file"}
                accept="application/pdf"
                disabled={isExtracting}
                onChange={e => setFile(e.target.files[0])}
              ></Input>
            </Field>
          </FieldGroup>
          <div className="flex justify-between">
            <FieldLabel>Delay</FieldLabel>
            {speed} ms
          </div>
          <Slider max={600} step={20} value={speed} onValueChange={value => setSpeed(value)}></Slider>
          <Button size="lg" type={"submit"}>
            Read
          </Button>
        </FieldSet>
      </form>
      {extractedText.text}
    </div>
  );
}
