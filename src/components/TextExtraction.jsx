import { Field, FieldDescription, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "./ui/field";
import { Textarea } from "./ui/textarea";

export default function TextExtraction() {
  return (
    <div>
      <FieldSet>
        <FieldLegend>Text to read</FieldLegend>
        <FieldDescription>Paste the text to read, or extract from pdf(beta)</FieldDescription>
        <FieldGroup className={"flex flex-row"}>
          <Field>
            <FieldLabel>Paste the string</FieldLabel>
            <Textarea></Textarea>
          </Field>
          {/* TODO: To add string extraction from pdf */}
          {/* <Field>
            <FieldLabel>Upload the PDF</FieldLabel>
            <Input type={"file"}></Input>
          </Field> */}
        </FieldGroup>
      </FieldSet>
    </div>
  );
}
