CREATE TABLE IF NOT EXISTS public.record_feedback (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    record_type text NOT NULL
        CHECK (record_type IN ('weekly_report', 'attendance', 'evangelism', 'follow_up')),
    record_id text NOT NULL,
    cell_id uuid NOT NULL,
    comment_text text NOT NULL
        CHECK (char_length(btrim(comment_text)) BETWEEN 1 AND 2000),
    author_id uuid NOT NULL REFERENCES auth.users(id),
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS record_feedback_record_created_idx
    ON public.record_feedback (record_type, record_id, created_at);

ALTER TABLE public.record_feedback ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON public.record_feedback TO authenticated;

DO $migration$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_policies
        WHERE schemaname = 'public'
            AND tablename = 'record_feedback'
            AND policyname = 'Cell leaders and coordinators read record feedback'
    ) THEN
        EXECUTE $policy$
            CREATE POLICY "Cell leaders and coordinators read record feedback"
                ON public.record_feedback
                FOR SELECT
                TO authenticated
                USING (
                    public.cms_my_role() = 'coordinator'
                    OR (
                        public.cms_my_role() = 'cell_leader'
                        AND EXISTS (
                            SELECT 1
                            FROM public.cms_my_cells() AS my_cell
                            WHERE my_cell.cell_id = record_feedback.cell_id
                        )
                    )
                )
        $policy$;
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM pg_policies
        WHERE schemaname = 'public'
            AND tablename = 'record_feedback'
            AND policyname = 'Coordinators comment on existing cell records'
    ) THEN
        EXECUTE $policy$
            CREATE POLICY "Coordinators comment on existing cell records"
                ON public.record_feedback
                FOR INSERT
                TO authenticated
                WITH CHECK (
                    public.cms_my_role() = 'coordinator'
                    AND author_id = auth.uid()
                    AND (
                        (
                            record_type = 'weekly_report'
                            AND EXISTS (
                                SELECT 1
                                FROM public.weekly_reports AS record
                                WHERE record.id::text = record_feedback.record_id
                                    AND record.cell_id = record_feedback.cell_id
                            )
                        )
                        OR (
                            record_type = 'attendance'
                            AND EXISTS (
                                SELECT 1
                                FROM public.attendance_sessions AS record
                                WHERE record.id::text = record_feedback.record_id
                                    AND record.cell_id = record_feedback.cell_id
                            )
                        )
                        OR (
                            record_type = 'evangelism'
                            AND EXISTS (
                                SELECT 1
                                FROM public.evangelism AS record
                                WHERE record.id::text = record_feedback.record_id
                                    AND record.cell_id = record_feedback.cell_id
                            )
                        )
                        OR (
                            record_type = 'follow_up'
                            AND EXISTS (
                                SELECT 1
                                FROM public.follow_ups AS record
                                WHERE record.id::text = record_feedback.record_id
                                    AND record.cell_id = record_feedback.cell_id
                            )
                        )
                    )
                )
        $policy$;
    END IF;
END
$migration$;
