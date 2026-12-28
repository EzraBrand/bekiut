# Mishneh Torah and Yerushalmi snapshots

Use the [Sefaria export catalog](https://raw.githubusercontent.com/Sefaria/Sefaria-Export/master/books.json). Save it as `corpus/study/books.json` in a clean ignored source directory. Run `scripts/node_modules/.bin/tsx artifacts/api-server/scripts/study-books.ts corpus/study` from the workspace root. The generator fetches named editions, checks licenses and alignment, and compresses each book. Review coverage, compare the live editions and repeat with `--upload` to verify all objects before replacing the manifest. Keep older objects for prior deployments.

The 2026-12-02 catalog provides the Touger translation alongside Torat Emet 363 (370 for Sefer Ahavah) and Wikisource for introductory material. Leavened and Unleavened Bread 9 uses Wikisource and R. Francis Nataf as on Sefaria; this chapter is not in Touger’s export. Torah Study 7 has a gap and uses live lookup. Yerushalmi uses Heinrich Guggenheimer's two editions. Shabbat 16:3, Beitzah 1:1 and Sanhedrin 6:6 have missing translation segments, so those individual passages retain live recovery. Existing missing-text navigation rules still apply. Do not fill unaligned passages from a different edition without checking attribution.

Suggested announcement after publishing:

> Bekiut’s dictionary indexes now include 7,755 more headwords across BDB, Jastrow and Ben-Yehuda. We’ve also stored 1,003 Mishneh Torah chapters and 2,201 Yerushalmi halakhot to keep study available when Sefaria limits requests. https://bekiut.com/
