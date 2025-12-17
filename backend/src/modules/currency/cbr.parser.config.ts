import { XMLParser } from 'fast-xml-parser';

export const cbrXmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '',
  trimValues: true,

  parseTagValue: false,
  parseAttributeValue: false
});
