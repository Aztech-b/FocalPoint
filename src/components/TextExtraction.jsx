import { useContext, useRef } from "react";
import { TextContext } from "../App";
import { Button } from "./ui/button";
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "./ui/field";
import { Textarea } from "./ui/textarea";

export default function TextExtraction() {
  const textRef = useRef(null);
  const { setText } = useContext(TextContext);

  const handleGetText = e => {
    e.preventDefault();
    if (!textRef.current) return; // Guard against null ref

    setText(textRef.current.value);
    console.log(textRef.current.value);
  };

  return (
    <div>
      <FieldSet>
        <FieldLegend>Text to read</FieldLegend>
        <FieldDescription>Paste the text to read, or extract from pdf(beta)</FieldDescription>
        <FieldGroup>
          <Field>
            <FieldLabel>Paste the string</FieldLabel>
            <Textarea ref={textRef}></Textarea>
          </Field>
          {/* TODO: To add string extraction from pdf */}
          {/* <Field>
            <FieldLabel>Upload the PDF</FieldLabel>
            <Input type={"file"}></Input>
          </Field> */}
        </FieldGroup>
        <Button size="lg" onClick={handleGetText}>
          Read
        </Button>
      </FieldSet>
    </div>
  );
}
