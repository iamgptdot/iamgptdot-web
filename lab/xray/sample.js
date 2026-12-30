import { crc32 } from "./zip.js";

// This fictional file is built locally. The sample and a picked file both enter
// the worker as a File, so the interface has no preset findings or special path.
export const sampleName = "Saturday hours.docx";

const word = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
const rels = "http://schemas.openxmlformats.org/package/2006/relationships";
const office = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";

export const sampleParts = {
  "[Content_Types].xml": `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
    <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
    <Default Extension="xml" ContentType="application/xml"/>
    <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
    <Override PartName="/word/comments.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.comments+xml"/>
    <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
  </Types>`,
  "_rels/.rels": `<Relationships xmlns="${rels}">
    <Relationship Id="rId1" Type="${office}/officeDocument" Target="word/document.xml"/>
    <Relationship Id="rId2" Type="${rels}/metadata/core-properties" Target="docProps/core.xml"/>
  </Relationships>`,
  "word/_rels/document.xml.rels": `<Relationships xmlns="${rels}">
    <Relationship Id="rId1" Type="${office}/comments" Target="comments.xml"/>
  </Relationships>`,
  "word/document.xml": `<w:document xmlns:w="${word}">
    <w:body>
      <w:p>
        <w:r><w:t xml:space="preserve">From 9 January, the bookshop opens at </w:t></w:r>
        <w:commentRangeStart w:id="0"/>
        <w:del w:id="1" w:author="Shop manager">
          <w:r><w:delText>9 am</w:delText></w:r>
        </w:del>
        <w:ins w:id="2" w:author="Shop manager">
          <w:r><w:t>10 am</w:t></w:r>
        </w:ins>
        <w:commentRangeEnd w:id="0"/>
        <w:r><w:commentReference w:id="0"/></w:r>
        <w:r><w:t xml:space="preserve"> on Saturdays.</w:t></w:r>
      </w:p>
      <w:p><w:r><w:t>Saturday collections start at 10.30 am.</w:t></w:r></w:p>
      <w:p><w:r><w:t>Keyholders must arrive by 9.30 am for the delivery.</w:t></w:r></w:p>
      <w:p><w:r><w:t>The shorter shift saves £180 a week in wages.</w:t></w:r></w:p>
      <w:p><w:r><w:rPr><w:vanish/></w:rPr><w:t>Managers’ draft only.</w:t></w:r></w:p>
      <w:sectPr/>
    </w:body>
  </w:document>`,
  "word/comments.xml": `<w:comments xmlns:w="${word}">
    <w:comment w:id="0" w:author="Shop manager" w:date="2026-12-30T09:00:00Z">
      <w:p><w:r><w:t>Two staff are off the early shift. Keep the rota internal.</w:t></w:r></w:p>
    </w:comment>
  </w:comments>`,
  "docProps/core.xml": `<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:creator>Shop office</dc:creator>
    <cp:lastModifiedBy>Shop manager</cp:lastModifiedBy>
  </cp:coreProperties>`,
};

// Minimal stored ZIP writer for this fixture and synthetic test packages.
export function makeDocx(files = sampleParts) {
  const utf8 = new TextEncoder();
  const local = [],
    central = [];
  let offset = 0;

  for (const [path, xml] of Object.entries(files)) {
    const name = utf8.encode(path),
      data = utf8.encode(xml);
    const header = new Uint8Array(30 + name.length);
    const record = new DataView(header.buffer);
    record.setUint32(0, 0x04034b50, true);
    record.setUint16(4, 20, true);
    record.setUint16(12, 0x21, true); // Fixed ZIP date, 1 January 1980.
    record.setUint32(14, crc32(data), true);
    record.setUint32(18, data.length, true);
    record.setUint32(22, data.length, true);
    record.setUint16(26, name.length, true);
    header.set(name, 30);
    local.push(header, data);

    const row = new Uint8Array(46 + name.length);
    const view = new DataView(row.buffer);
    view.setUint32(0, 0x02014b50, true);
    view.setUint16(4, 20, true);
    row.set(header.subarray(4, 30), 6);
    view.setUint32(42, offset, true);
    row.set(name, 46);
    central.push(row);
    offset += header.length + data.length;
  }

  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, central.length, true);
  end.setUint16(10, central.length, true);
  end.setUint32(
    12,
    central.reduce((sum, row) => sum + row.length, 0),
    true,
  );
  end.setUint32(16, offset, true);

  return new File([...local, ...central, end], sampleName, {
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  });
}
