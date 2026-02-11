import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  Link,
  StyleSheet,
  pdf,
} from "@react-pdf/renderer";
import type { CoverLetterData } from "@/types";

const styles = StyleSheet.create({
  page: {
    paddingTop: 50,
    paddingBottom: 50,
    paddingHorizontal: 60,
    fontFamily: "Times-Roman",
    fontSize: 11,
    lineHeight: 1.5,
    color: "#000000",
  },
  header: {
    alignItems: "center",
    marginBottom: 20,
  },
  name: {
    fontSize: 22,
    fontFamily: "Times-Bold",
    marginBottom: 4,
  },
  contactLine: {
    fontSize: 10,
    color: "#333333",
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 0,
  },
  contactText: {
    fontSize: 10,
    color: "#333333",
  },
  contactLink: {
    fontSize: 10,
    color: "#1155cc",
    textDecoration: "none",
  },
  separator: {
    fontSize: 10,
    color: "#333333",
    marginHorizontal: 4,
  },
  date: {
    marginBottom: 12,
  },
  recipientBlock: {
    marginBottom: 12,
  },
  subjectLine: {
    fontFamily: "Times-Bold",
    marginBottom: 12,
  },
  salutation: {
    marginBottom: 10,
  },
  bodyParagraph: {
    marginBottom: 10,
    textAlign: "justify",
  },
  closing: {
    marginTop: 10,
    marginBottom: 6,
  },
  sincerely: {
    marginBottom: 18,
  },
  signatureName: {
    fontFamily: "Times-Bold",
  },
  pageNumber: {
    position: "absolute",
    bottom: 30,
    left: 0,
    right: 0,
    textAlign: "center",
    fontSize: 10,
    color: "#333333",
  },
});

function ContactLine({ data }: { data: CoverLetterData }) {
  const items: React.ReactNode[] = [];

  if (data.phone) {
    items.push(<Text key="phone" style={styles.contactText}>{data.phone}</Text>);
  }
  if (data.email) {
    items.push(
      <Link key="email" src={`mailto:${data.email}`} style={styles.contactLink}>
        {data.email}
      </Link>
    );
  }
  if (data.linkedin) {
    items.push(
      <Link key="linkedin" src={`https://${data.linkedin}`} style={styles.contactLink}>
        LinkedIn
      </Link>
    );
  }
  if (data.github) {
    items.push(
      <Link key="github" src={`https://${data.github}`} style={styles.contactLink}>
        GitHub
      </Link>
    );
  }
  if (data.website) {
    items.push(
      <Link key="website" src={`https://${data.website}`} style={styles.contactLink}>
        Website
      </Link>
    );
  }

  return (
    <View style={styles.contactLine}>
      {items.map((item, i) => (
        <React.Fragment key={i}>
          {i > 0 && <Text style={styles.separator}>|</Text>}
          {item}
        </React.Fragment>
      ))}
    </View>
  );
}

function CoverLetterPDF({ data }: { data: CoverLetterData }) {
  const paragraphs = data.body
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <Document>
      <Page size="LETTER" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.name}>{data.name}</Text>
          <ContactLine data={data} />
        </View>

        {/* Date */}
        <Text style={styles.date}>{data.date}</Text>

        {/* Recipient */}
        <View style={styles.recipientBlock}>
          <Text>Hiring Manager</Text>
          {data.companyName && data.companyName !== "Unknown" && (
            <Text>{data.companyName}</Text>
          )}
        </View>

        {/* Subject Line */}
        <Text style={styles.subjectLine}>
          Re: {data.roleTitle}
        </Text>

        {/* Salutation */}
        <Text style={styles.salutation}>Dear Hiring Manager,</Text>

        {/* Body Paragraphs */}
        {paragraphs.map((paragraph, i) => (
          <Text key={i} style={styles.bodyParagraph}>
            {paragraph}
          </Text>
        ))}

        {/* Closing */}
        <Text style={styles.closing}>
          Thank you for considering my application.
        </Text>
        <Text style={styles.sincerely}>Sincerely,</Text>
        <Text style={styles.signatureName}>{data.name}</Text>

        {/* Page Number */}
        <Text
          style={styles.pageNumber}
          render={({ pageNumber, totalPages }) =>
            totalPages > 1 ? `${pageNumber}` : ""
          }
          fixed
        />
      </Page>
    </Document>
  );
}

export async function generatePDF(data: CoverLetterData): Promise<Blob> {
  const blob = await pdf(<CoverLetterPDF data={data} />).toBlob();
  return blob;
}
