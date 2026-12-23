# Treasury of Scripture Knowledge

`treasury-of-scripture-knowledge.db` contains the classic **Treasury of Scripture Knowledge (TSK)** reference table. Each entry connects a KJV word or phrase anchor to its semicolon-separated target passages.

Source table: [`narthur/tsk-cli`](https://github.com/narthur/tsk-cli), distributed as a developer-oriented `tskxref.txt` table. The classic CrossWire TSK module is listed as **Public Domain**.

The database retains the raw target-reference notation from the source. It does not include the copyrighted *New Treasury of Scripture Knowledge* or other enhanced commercial editions.

The app's copy in `data/tsk` differs from that table in its anchors only, so that each one can be marked in the app's KJV text: misprints of the KJV's words are mended, entries that stood one verse early are moved to their own verse, and an anchor the verse does not have word for word (another spelling or name, a marginal reading, an editor's remark) names the KJV words it is a note on as a third element, `[anchor, references, words]`. Every reference is as in the table.

Rebuild with `python scripts/import_tsk.py`, `python scripts/export_tsk.py`, then `python scripts/fix_tsk_anchor_marks.py`.
