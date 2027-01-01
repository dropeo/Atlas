package pt.atlas.core.common;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class IbanTest {

    @ParameterizedTest
    @ValueSource(strings = {
            "PT50 0002 0123 1234 5678 9015 4",
            "pt50000201231234567890154",
            "DE89 3704 0044 0532 0130 00",
            "ES91 2100 0418 4502 0005 1332",
            "FR14 2004 1010 0505 0001 3M02 606",
            "GB29 NWBK 6016 1331 9268 19",
            "PL61109010140000071219812874",
            "SE4550000000058398257466",
            "DK5000400440116243",
            "FI2112345600000785",
            "NO9386011117947",
            "GR1601101250000000012300695",
            "RO49AAAA1B31007593840000",
            "CZ6508000000192000145399",
            "MT84MALT011000012345MTLCAST001S",
            "GI75NWBK000000007099453",
            "AL47212110090000000235698741",
            "MD24AG000225100013104168",
            "ME25505000012345678951",
            "MK07250120000058984",
            "RS35260005601001611379"})
    void acceptsValidIbans(String iban) {
        assertThat(Iban.isValid(iban)).isTrue();
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "PT50 0002 0123 1234 5678 9015 5",  // dígito de controlo errado
            "PT50 0002 0123 1234 5678 9015",    // comprimento errado
            "PT50 0002 0123 1234 5678 901A 4",  // letras num IBAN português
            "XX89 3704 0044 0532 0130 00",      // país desconhecido
            "",
            "   "})
    void rejectsInvalidIbans(String iban) {
        assertThat(Iban.isValid(iban)).isFalse();
    }

    @Test
    void rejectsNull() {
        assertThat(Iban.isValid(null)).isFalse();
    }

    @Test
    void generatesValidPortugueseIbansWithCheckDigits50() {
        for (long n = 1; n < 2_000; n += 7) {
            String iban = Iban.portuguese("0099", "0001", "%011d".formatted(n * 7_919));
            assertThat(iban).startsWith("PT50").hasSize(25);
            assertThat(Iban.isValid(iban)).as(iban).isTrue();
        }
    }

    @Test
    void generationRejectsMalformedParts() {
        assertThatThrownBy(() -> Iban.portuguese("99", "0001", "123")).isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void formatsInGroupsOfFour() {
        assertThat(Iban.format("PT50000201231234567890154")).isEqualTo("PT50 0002 0123 1234 5678 9015 4");
    }
}
