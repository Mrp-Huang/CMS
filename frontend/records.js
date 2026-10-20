/* =====================================================
   CMS - RECORDS CENTER
   COMPLETE CONNECTED VERSION

   PRESERVES:
   - Attendance
   - Weekly Reports
   - Follow-ups
   - Evangelism
   - Visitors
   - Search
   - Date filtering
   - Tabs
   - View
   - Download
   - Delete
   - Export All
   - Print
   - Existing localStorage backup/cache
   - Supabase live member/cell reference lookup
   - Supabase live visitor + visitor history lookup

   IMPORTANT:
   Registered attendance members are resolved from
   Supabase public.members so the Records Center
   does not display "Unknown Member" when the member
   exists in the live CMS database.

   IMPORTANT:
   Visitors are read from:
       visitors
       visitor_visits

   Visitors are NOT deleted from Records Center because
   visitor_visits depends on the visitor record.
   ===================================================== */


/* =====================================================
   STORAGE KEYS
   ===================================================== */

const ATTENDANCE_KEYS = [

    "cmsAttendance",

    "cmsAttendances",

    "attendanceRecords"

];


const REPORT_KEYS = [

    "cmsWeeklyReports",

    "cmsReports",

    "weeklyReports"

];


const FOLLOW_UP_KEYS = [

    "cmsFollowUps",

    "cmsFollowups",

    "followUps",

    "followups"

];


const EVANGELISM_KEYS = [

    "cmsEvangelism"

];


const MEMBERS_KEY =
    "cmsMembers";


/* =====================================================
   LOCAL STORAGE READER
   ===================================================== */

function readStorageArray(
    keys
) {

    for (
        const key of keys
    ) {

        try {

            const value =
                JSON.parse(
                    localStorage.getItem(
                        key
                    )
                );


            if (
                Array.isArray(
                    value
                )
            ) {

                return value;

            }

        }

        catch (error) {

            console.warn(
                "CMS Records storage read:",
                key,
                error
            );

        }

    }


    return [];

}


/* =====================================================
   INITIAL DATA
   ===================================================== */

let attendanceRecords =
    readStorageArray(
        ATTENDANCE_KEYS
    );


let weeklyReports =
    readStorageArray(
        REPORT_KEYS
    );


let followUps =
    readStorageArray(
        FOLLOW_UP_KEYS
    );


let evangelismRecords =
    readStorageArray(
        EVANGELISM_KEYS
    );


/* =====================================================
   LIVE VISITOR DATA
   ===================================================== */

let visitorRecords =
    [];


let visitorVisitRecords =
    [];


/* =====================================================
   LOCAL FALLBACK CELLS
   ===================================================== */

function getLocalCells() {

    try {

        const value =
            JSON.parse(
                localStorage.getItem(
                    "cmsCells"
                )
            );


        return Array.isArray(
            value
        )
            ? value
            : [];

    }

    catch {

        return [];

    }

}


/* =====================================================
   LOCAL FALLBACK MEMBERS
   ===================================================== */

function getLocalMembers() {

    try {

        const value =
            JSON.parse(
                localStorage.getItem(
                    MEMBERS_KEY
                )
            );


        return Array.isArray(
            value
        )
            ? value
            : [];

    }

    catch {

        return [];

    }

}


/* =====================================================
   REFERENCE DATA
   ===================================================== */

let cells =
    getLocalCells();


let members =
    getLocalMembers();


/* =====================================================
   FILTER STATE
   ===================================================== */

let currentType =
    "all";

let linkedCellId =
    "";

let linkedDateStart =
    "";

let linkedDateEnd =
    "";


let selectedRecord =
    null;


let displayedVisitorGroups =
    [];


/* =====================================================
   LIVE SUPABASE STATE
   ===================================================== */

let cmsRecordsSupabase =
    window.supabaseClient ||
    null;


let recordsLiveReferenceLoaded =
    false;

let recordsMediaCoordinator =
    false;

let recordsMediaRenderVersion =
    0;

const CMS_RECORD_REPORT_PHOTO_BUCKET =
    "weekly-report-photos";


/* =====================================================
   DOM ELEMENTS
   ===================================================== */

const recordsTablePanel =
    document.getElementById(
        "recordsTablePanel"
    );

const mediaLibraryTab =
    document.getElementById(
        "mediaLibraryTab"
    );

const mediaLibraryPanel =
    document.getElementById(
        "mediaLibraryPanel"
    );

const mediaLibraryGallery =
    document.getElementById(
        "mediaLibraryGallery"
    );

const mediaLibraryCount =
    document.getElementById(
        "mediaLibraryCount"
    );

const recordsTableBody =
    document.getElementById(
        "recordsTableBody"
    );


const recordSearch =
    document.getElementById(
        "recordSearch"
    );


const recordDate =
    document.getElementById(
        "recordDate"
    );

const linkedRecordsNotice =
    document.getElementById(
        "linkedRecordsNotice"
    );


const clearFiltersButton =
    document.getElementById(
        "clearFiltersButton"
    );


const recordTabs =
    document.querySelectorAll(
        ".record-tab"
    );


const totalRecords =
    document.getElementById(
        "totalRecords"
    );


const totalAttendance =
    document.getElementById(
        "totalAttendance"
    );


const totalReports =
    document.getElementById(
        "totalReports"
    );


const totalFollowUps =
    document.getElementById(
        "totalFollowUps"
    );


const totalEvangelism =
    document.getElementById(
        "totalEvangelism"
    );


const totalVisitors =
    document.getElementById(
        "totalVisitors"
    );


const latestRecord =
    document.getElementById(
        "latestRecord"
    );


const recordCountText =
    document.getElementById(
        "recordCountText"
    );


const recordsMediaAccessReady =
    (async function() {

        if (
            !mediaLibraryTab ||
            !window.CMSAccess ||
            typeof window.CMSAccess.initialize !== "function"
        ) {

            return false;

        }


        try {

            const access =
                await window.CMSAccess.initialize();

            recordsMediaCoordinator =
                access?.role === "coordinator";

            mediaLibraryTab.hidden =
                !recordsMediaCoordinator;

            return recordsMediaCoordinator;

        }

        catch (error) {

            console.error(
                "CMS Records: coordinator media access could not be verified:",
                error
            );

            mediaLibraryTab.hidden =
                true;

            return false;

        }

    })();


const recordModal =
    document.getElementById(
        "recordModal"
    );


const recordDetails =
    document.getElementById(
        "recordDetails"
    );


const modalRecordTitle =
    document.getElementById(
        "modalRecordTitle"
    );


const closeRecordModal =
    document.getElementById(
        "closeRecordModal"
    );


const closeRecordButton =
    document.getElementById(
        "closeRecordButton"
    );


const recordReportModal =
    document.getElementById(
        "recordReportModal"
    );


const recordReportSubtitle =
    document.getElementById(
        "recordReportSubtitle"
    );


const recordReportContent =
    document.getElementById(
        "recordReportContent"
    );


const closeRecordReportModal =
    document.getElementById(
        "closeRecordReportModal"
    );


const closeRecordReportButton =
    document.getElementById(
        "closeRecordReportButton"
    );


const printRecordReportButton =
    document.getElementById(
        "printRecordReportButton"
    );


const saveRecordReportButton =
    document.getElementById(
        "saveRecordReportButton"
    );


const downloadRecordButton =
    document.getElementById(
        "downloadRecordButton"
    );


const printRecordButton =
    document.getElementById(
        "printRecordButton"
    );


const exportAllButton =
    document.getElementById(
        "exportAllButton"
    );


const printButton =
    document.getElementById(
        "printButton"
    );


/* =====================================================
   REFRESH LOCAL DATA
   ===================================================== */

function refreshAllData() {

    if (
        !recordsLiveReferenceLoaded
    ) {

        cells =
            getLocalCells();


        members =
            getLocalMembers();

    }


    attendanceRecords =
        readStorageArray(
            ATTENDANCE_KEYS
        );


    weeklyReports =
        readStorageArray(
            REPORT_KEYS
        );


    followUps =
        readStorageArray(
            FOLLOW_UP_KEYS
        );


    evangelismRecords =
        readStorageArray(
            EVANGELISM_KEYS
        );

}


/* =====================================================
   CELL NAME
   ===================================================== */

function getCellName(
    cellId
) {

    const cell =
        cells.find(
            function(item) {

                return (
                    String(
                        item.id
                    ) ===
                    String(
                        cellId
                    )
                );

            }
        );


    return (
        cell?.name ||
        cell?.cellName ||
        "Unknown cell"
    );

}


/* =====================================================
   LEADER BY ID
   ===================================================== */

function getLeaderById(
    assignedTo
) {

    if (
        !assignedTo
    ) {

        return null;

    }

    const rawValue =
        String(
            assignedTo
        )
        .trim();

    let normalizedId =
        rawValue;

    if (
        normalizedId.startsWith(
            "leader:"
        )
    ) {

        normalizedId =
            normalizedId.substring(
                7
            );

    }

    if (
        !normalizedId ||
        normalizedId.toLowerCase() ===
        "coordinator"
    ) {

        return null;

    }

    const leaderSources = [
        JSON.parse(
            localStorage.getItem(
                "cmsCellLeaders"
            ) || "[]"
        ),
        JSON.parse(
            localStorage.getItem(
                "cmsLeaders"
            ) || "[]"
        )
    ];

    for (
        const source of leaderSources
    ) {

        const leader =
            Array.isArray(source)
                ? source.find(
                    function(item) {

                        return (
                            String(
                                item?.id ||
                                ""
                            )
                            .trim() ===
                            String(
                                normalizedId
                            )
                            .trim()
                        );

                    }
                )
                : null;

        if (
            leader
        ) {

            return leader;

        }

    }

    return null;

}


function looksLikeUUID(
    value
) {

    if (
        typeof value !== "string"
    ) {

        return false;

    }

    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        value.trim()
    );

}


function findLeaderByStoredValue(
    value
) {

    if (
        !value
    ) {

        return null;

    }

    const rawValue =
        String(
            value
        )
        .trim();

    if (
        !rawValue
    ) {

        return null;

    }

    const sources = [
        JSON.parse(
            localStorage.getItem(
                "cmsCellLeaders"
            ) || "[]"
        ),
        JSON.parse(
            localStorage.getItem(
                "cmsLeaders"
            ) || "[]"
        )
    ];

    for (
        const source of sources
    ) {

        const items =
            Array.isArray(
                source
            )
                ? source
                : [];

        const match =
            items.find(
                function(item) {

                    return (
                        String(
                            item?.id ||
                            ""
                        )
                        .trim() ===
                        rawValue ||

                        String(
                            item?.auth_user_id ||
                            item?.authUserId ||
                            ""
                        )
                        .trim() ===
                        rawValue ||

                        String(
                            item?.profile_id ||
                            item?.profileId ||
                            ""
                        )
                        .trim() ===
                        rawValue ||

                        String(
                            item?.user_id ||
                            item?.userId ||
                            ""
                        )
                        .trim() ===
                        rawValue ||

                        String(
                            item?.full_name ||
                            item?.fullName ||
                            item?.leaderName ||
                            item?.name ||
                            ""
                        )
                        .trim() ===
                        rawValue
                    );

                }
            );

        if (
            match
        ) {

            return match;

        }

    }

    return null;

}


function resolveAssignedToName(
    assignedTo,
    fallbackName = ""
) {

    const cleanFallback =
        typeof fallbackName === "string"
            ? fallbackName.trim()
            : "";

    const valueToResolve =
        assignedTo !== undefined &&
        assignedTo !== null &&
        String(
            assignedTo
        ).trim() !== ""
            ? String(
                assignedTo
            ).trim()
            : "";

    if (
        valueToResolve &&
        (
            valueToResolve.toLowerCase() ===
            "coordinator" ||
            valueToResolve.toLowerCase().includes(
                "coordinator"
            ) ||
            (
                window.cmsFollowUpsCoordinatorProfileId &&
                String(
                    window.cmsFollowUpsCoordinatorProfileId
                )
                .toLowerCase() ===
                valueToResolve.toLowerCase()
            )
        )
    ) {

        return "Coordinator";

    }

    if (
        valueToResolve &&
        /^unknown(?:\s+(?:member|leader|cell))?$/i.test(
            valueToResolve
        )
    ) {

        return "Cell Leader";

    }

    const leaderId =
        valueToResolve.startsWith(
            "leader:"
        )
            ? valueToResolve.substring(7)
            : valueToResolve;

    const leader =
        getLeaderById(
            leaderId
        ) ||
        findLeaderByStoredValue(
            leaderId
        );

    if (
        leader
    ) {

        return (
            leader.name ||
            leader.fullName ||
            leader.leaderName ||
            leader.full_name ||
            "Cell Leader"
        );

    }

    if (
        cleanFallback &&
        !looksLikeUUID(
            cleanFallback
        ) &&
        !/^unknown(?:\s+(?:member|leader|cell))?$/i.test(
            cleanFallback
        )
    ) {

        if (
            /coordinator/i.test(
                cleanFallback
            )
        ) {

            return "Coordinator";

        }

        return cleanFallback;

    }

    if (
        !valueToResolve &&
        looksLikeUUID(
            cleanFallback
        )
    ) {

        valueToResolve =
            cleanFallback;

    }

    const uuidCandidate =
        looksLikeUUID(
            valueToResolve
        )
            ? valueToResolve
            : (
                looksLikeUUID(
                    cleanFallback
                )
                    ? cleanFallback
                    : ""
            );

    if (
        uuidCandidate
    ) {

        const storedLeader =
            findLeaderByStoredValue(
                uuidCandidate
            );

        if (
            storedLeader
        ) {

            return (
                storedLeader.name ||
                storedLeader.fullName ||
                storedLeader.leaderName ||
                storedLeader.full_name ||
                "Cell Leader"
            );

        }

        return "Cell Leader";

    }

    if (
        !valueToResolve
    ) {

        return (
            cleanFallback ||
            "—"
        );

    }

    return (
        cleanFallback ||
        "—"
    );

}


/* =====================================================
   MEMBER BY ID
   ===================================================== */

function getMemberById(
    memberId
) {

    if (
        !memberId
    ) {

        return null;

    }


    const normalizedId =
        String(
            memberId
        )
        .trim();


    return (
        members.find(
            function(member) {

                return (
                    String(
                        member?.id ||
                        ""
                    )
                    .trim() ===
                    normalizedId
                );

            }
        ) ||
        null
    );

}


/* =====================================================
   MEMBER FULL NAME
   ===================================================== */

function memberFullName(
    member
) {

    if (
        !member
    ) {

        return "";

    }

    const candidate =
        member.name ||

        member.fullName ||

        member.memberName ||

        [
            member.first_name,
            member.last_name
        ]
        .filter(
            Boolean
        )
        .join(" ")

    if (
        typeof candidate === "string" &&
        /^unknown(?:\s+(?:member|leader|cell))?$/i.test(candidate.trim())
    ) {

        return "";

    }

    return String(candidate || "").trim();

}


/* =====================================================
   BUILD MEMBER ENTRY
   ===================================================== */

function buildMemberEntry(
    entry
) {

    const memberId =

        entry?.memberId ||

        entry?.member_id ||

        entry?.memberID ||

        null;


    const member =
        getMemberById(
            memberId
        );


    const directNameCandidate =
        entry?.name ||
        entry?.fullName ||
        entry?.full_name ||
        entry?.memberName ||
        entry?.member_name;

    const resolvedName =

        memberFullName(
            member
        )

        ||

        (
            typeof directNameCandidate === "string" &&
            !/^unknown(?:\s+(?:member|leader|cell))?$/i.test(directNameCandidate.trim())
                ? directNameCandidate
                : ""
        )

        ||

        (
            memberId
                ? `Member ${memberId}`
                : "Registered Member"
        );


    const resolvedPhone =

        member?.phone

        ||

        member?.phoneNumber

        ||

        member?.telephone

        ||

        member?.mobile

        ||

        entry?.phone

        ||

        entry?.phoneNumber

        ||

        "—";


    const resolvedYear =

        member?.year

        ||

        member?.yearOfStudy

        ||

        member?.year_of_study

        ||

        entry?.year

        ||

        entry?.yearOfStudy

        ||

        entry?.year_of_study

        ||

        "—";


    const resolvedCombination =

        member?.combination

        ||

        entry?.combination

        ||

        "—";


    return {

        memberId:
            memberId ||
            "",

        name:
            resolvedName,

        phone:
            resolvedPhone,

        year:
            resolvedYear,

        combination:
            resolvedCombination,

        association:
            "GBU-RUKARA",

        status:
            entry?.status ||

            entry?.attendance_status ||

            "—",

        type:
            "Member"

    };

}


/* =====================================================
   BUILD VISITOR ENTRY
   ===================================================== */

function buildVisitorEntry(
    visitor
) {

    return {

        id:
            visitor?.id ||
            "",

        name:
            visitor?.name ||

            visitor?.fullName ||

            visitor?.full_name ||

            visitor?.memberName ||

            "Visitor",

        phone:
            visitor?.phone ||

            visitor?.phoneNumber ||

            visitor?.telephone ||

            visitor?.mobile ||

            "—",

        year:
            visitor?.year ||

            visitor?.yearOfStudy ||

            visitor?.year_of_study ||

            "—",

        combination:
            visitor?.combination ||

            "—",

        association:
            visitor?.association ||

            visitor?.belongsTo ||

            visitor?.belongs_to ||

            "—",

        status:
            visitor?.status ||

            visitor?.attendance_status ||

            "—",

        type:
            "Visitor / Newcomer"

    };

}


/* =====================================================
   NORMALIZE STATUS
   ===================================================== */

function normalizeStatus(
    value
) {

    return String(
        value ||
        ""
    )
    .trim()
    .toLowerCase();

}


/* =====================================================
   NORMALIZE ATTENDANCE
   ===================================================== */

function normalizeAttendance(
    record
) {

    const date =

        record?.date ||

        record?.meetingDate ||

        record?.attendanceDate ||

        record?.createdAt ||

        record?.meeting_date ||

        "";


    const cellId =

        record?.cellId ||

        record?.cell ||

        record?.cell_id ||

        "";


    const cellName =

        record?.cellName ||

        getCellName(
            cellId
        );


    const rawMembers =

        record?.members ||

        record?.entries ||

        record?.attendance ||

        record?.records ||

        [];


    const memberEntries =

        Array.isArray(
            rawMembers
        )

            ? rawMembers

                .filter(
                    function(entry) {

                        return !(
                            entry?.type ===
                                "visitor"

                            ||

                            entry?.type ===
                                "newcomer"

                            ||

                            entry?.isVisitor ===
                                true

                            ||

                            entry?.isNewcomer ===
                                true
                        );

                    }
                )

                .map(
                    buildMemberEntry
                )

            : [];


    const visitors =

        Array.isArray(
            record?.visitors
        )

            ? record.visitors
                .map(
                    buildVisitorEntry
                )

            : [];


    const entries = [

        ...memberEntries,

        ...visitors

    ];


    let present =
        0;


    let absent =
        0;


    let excused =
        0;


    let late =
        0;


    memberEntries.forEach(
        function(entry) {

            const s =
                normalizeStatus(
                    entry.status
                );


            if (
                s ===
                "present"
            ) {

                present++;

            }

            else if (
                s ===
                "absent"
            ) {

                absent++;

            }

            else if (
                s ===
                "excused"
            ) {

                excused++;

            }

            else if (
                s ===
                "late"
            ) {

                late++;

            }

        }
    );


    visitors.forEach(
        function(entry) {

            const s =
                normalizeStatus(
                    entry.status
                );


            if (
                s ===
                "present"
            ) {

                present++;

            }

            else if (
                s ===
                "absent"
            ) {

                absent++;

            }

            else if (
                s ===
                "late"
            ) {

                late++;

            }

        }
    );


    const totalMembers =
        memberEntries.length;


    const visitorTotal =
        visitors.length;


    const total =
        totalMembers +
        visitorTotal;


    const attendanceRate =
        total
            ? Math.round(
                (
                    (
                        present +
                        late
                    )
                    /
                    total
                ) *
                100
            )
            : 0;


    return {

        type:
            "attendance",

        original:
            record,

        id:
            record?.id ||
            `attendance-${Date.now()}`,

        date,

        cellId,

        cellName,

        entries,

        memberEntries,

        visitors:
            visitorTotal,

        present,

        absent,

        excused,

        late,

        totalMembers,

        attendanceRate

    };

}


/* =====================================================
   NORMALIZE REPORT
   ===================================================== */

function normalizeReport(
    report
) {

    const date =

        report?.date ||

        report?.reportDate ||

        report?.report_date ||

        report?.createdAt ||

        report?.created_at ||

        "";


    const cellId =

        report?.cellId ||

        report?.cell ||

        report?.cell_id ||

        "";


    return {

        type:
            "report",

        original:
            report,

        id:
            report?.id ||
            `report-${Date.now()}`,

        date,

        cellId,

        cellName:
            report?.cellName ||
            getCellName(
                cellId
            ),

        meetingLocation:
            report?.meetingLocation ||

            report?.meeting_location ||

            report?.location ||

            "—",

        status:
            report?.status ||

            "Draft",

        attendance:
            report?.attendance ||

            report?.attendanceSummary ||

            "—",

        membersLife:
            report?.membersLife ||

            report?.members_life ||

            report?.life ||

            "—",

        activityDone:
            report?.activityDone ||

            report?.activity_done ||

            report?.activity ||

            "—",

        challenges:
            report?.challenges ||

            report?.challengesNeeds ||

            report?.challenges_needs ||

            "—",

        followUp:
            report?.followUpNeeded ||

            report?.followUp ||

            report?.follow_up_needed ||

            "—",

        nextWeekPlan:
            report?.nextWeekPlan ||

            report?.next_week_plan ||

            "—",

        comments:
            report?.additionalComments ||

            report?.additional_comments ||

            report?.comments ||

            "—",

        createdAt:
            report?.createdAt ||

            report?.created_at ||

            "",

        updatedAt:
            report?.updatedAt ||

            report?.updated_at ||

            "",

        submittedAt:
            report?.submittedAt ||

            report?.submitted_at ||

            ""

    };

}


/* =====================================================
   NORMALIZE FOLLOW-UP
   ===================================================== */

function normalizeFollowUp(
    followUp
) {

    const date =

        followUp?.followUpDate ||

        followUp?.date ||

        followUp?.due_date ||

        followUp?.createdAt ||

        followUp?.created_at ||

        "";


    const cellId =

        followUp?.cellId ||

        followUp?.cell ||

        followUp?.cell_id ||

        "";


    const memberId =

        followUp?.memberId ||

        followUp?.member_id ||

        "";


    const member =
        getMemberById(
            memberId
        );


    const directMemberName =
        followUp?.memberName ||
        followUp?.member_name ||
        followUp?.name ||
        followUp?.fullName ||
        followUp?.full_name;

    const memberName =

        (
            typeof directMemberName === "string" &&
            !/^unknown(?:\s+(?:member|leader|cell))?$/i.test(directMemberName.trim())
                ? directMemberName
                : ""
        ) ||

        memberFullName(
            member
        ) ||

        (
            memberId
                ? `Member ${memberId}`
                : "Registered Member"
        );


    return {

        type:
            "followup",

        original:
            followUp,

        id:
            followUp?.id ||
            `followup-${Date.now()}`,

        date,

        cellId,

        cellName:
            followUp?.cellName ||
            getCellName(
                cellId
            ),

        memberId,

        memberName,

        memberPhone:
            member?.phone ||

            followUp?.memberPhone ||

            followUp?.member_phone ||

            "—",

        assignedTo:
            followUp?.assignedTo ||

            followUp?.assigned_to ||

            "",

        assignedToName:
            resolveAssignedToName(
                followUp?.assignedTo ||
                followUp?.assigned_to,
                followUp?.assignedToName ||
                followUp?.assigned_to_name
            ) ||

            "—",

        reason:
            followUp?.reason ||

            followUp?.subject ||

            "—",

        details:
            followUp?.details ||

            followUp?.description ||

            "—",

        priority:
            followUp?.priority ||

            "—",

        status:
            followUp?.status ||

            "—",

        actionTaken:
            followUp?.actionTaken ||

            followUp?.action_taken ||

            "—",

        nextAction:
            followUp?.nextAction ||

            followUp?.next_action ||

            "—"

    };

}


/* =====================================================
   NORMALIZE EVANGELISM
   ===================================================== */

function normalizeEvangelism(
    record
) {

    const date =

        record?.date ||

        record?.evangelismDate ||

        record?.evangelism_date ||

        record?.createdAt ||

        record?.created_at ||

        "";


    const cellId =

        record?.cellId ||

        record?.cell ||

        record?.cell_id ||

        "";


    const people =
        Array.isArray(
            record?.people
        )
            ? record.people
            : [];


    return {

        type:
            "evangelism",

        original:
            record,

        id:
            record?.id ||
            `evangelism-${Date.now()}`,

        date,

        cellId,

        cellName:
            record?.cellName ||
            getCellName(
                cellId
            ),

        leaderId:
            record?.leaderId ||

            record?.leader_id ||

            record?.recordedBy ||

            "",

        leaderName:
            record?.leaderName ||

            record?.recordedByName ||

            "—",

        evangelismType:
            record?.evangelismType ||

            record?.evangelism_type ||

            "—",

        location:
            record?.location ||

            "—",

        peopleReached:
            Number(
                record?.peopleReached ??
                record?.people_reached
            ) ||
            0,

        newPeople:
            Number(
                record?.newPeople ??
                record?.new_people
            ) ||
            0,

        saved:
            Number(
                record?.saved
            ) ||
            0,

        inProgress:
            Number(
                record?.inProgress ??
                record?.in_progress
            ) ||
            0,

        interested:
            Number(
                record?.interested
            ) ||
            0,

        followUpNeeded:
            Number(
                record?.followUpNeeded ??
                record?.follow_up_needed
            ) ||
            0,

        notYet:
            Number(
                record?.notYet ??
                record?.not_yet
            ) ||
            0,

        people,

        details:
            record?.details ||

            record?.description ||

            record?.notes ||

            "—",

        nextAction:
            record?.nextAction ||

            record?.next_action ||

            "—"

    };

}


/* =====================================================
   NORMALIZE VISITOR
   ===================================================== */

function normalizeVisitor(
    visitor
) {

    const cellId =

        visitor?.cell_id ||

        visitor?.cellId ||

        "";


    const cellName =

        visitor?.cellName ||

        getCellName(
            cellId
        );


    return {

        type:
            "visitor",

        original:
            visitor,

        id:
            visitor?.id ||
            "",

        date:

            visitor?.last_visit_date ||

            visitor?.lastVisitDate ||

            visitor?.first_visit_date ||

            visitor?.firstVisitDate ||

            visitor?.created_at ||

            "",

        cellId,

        cellName,

        name:

            visitor?.full_name ||

            visitor?.fullName ||

            visitor?.name ||

            "Unknown visitor",

        phone:

            visitor?.phone ||

            "—",

        year:

            visitor?.year_of_study ||

            visitor?.yearOfStudy ||

            visitor?.year ||

            "—",

        combination:

            visitor?.combination ||

            "—",

        association:

            visitor?.association ||

            "—",

        firstVisit:

            visitor?.first_visit_date ||

            visitor?.firstVisitDate ||

            "",

        lastVisit:

            visitor?.last_visit_date ||

            visitor?.lastVisitDate ||

            "",

        visitCount:

            Number(
                visitor?.visit_count ??
                visitor?.visitCount ??
                0
            ),

        convertedToMember:

            visitor?.converted_to_member ===
                true

            ||

            visitor?.convertedToMember ===
                true

    };

}


/* =====================================================
   ALL RECORDS
   ===================================================== */

function getAllRecords() {

    return [

        ...attendanceRecords.map(
            normalizeAttendance
        ),

        ...weeklyReports.map(
            normalizeReport
        ),

        ...followUps.map(
            normalizeFollowUp
        ),

        ...evangelismRecords.map(
            normalizeEvangelism
        ),

        ...visitorRecords.map(
            normalizeVisitor
        )

    ];

}


/* =====================================================
   FILTER
   ===================================================== */

function getFilteredRecords() {

    let records =
        getAllRecords();


    if (
        currentType !==
        "all"
    ) {

        records =
            records.filter(
                function(record) {

                    return (
                        record.type ===
                        currentType
                    );

                }
            );

    }

    if (linkedCellId) {

        records =
            records.filter(
                function(record) {

                    return String(
                        record.cellId || ""
                    ) === linkedCellId;

                }
            );

    }


    if (linkedDateStart || linkedDateEnd) {

        records =
            records.filter(
                function(record) {

                    const dateKey =
                        String(
                            record.date || ""
                        )
                        .slice(0, 10);


                    return Boolean(dateKey)
                        &&
                        (!linkedDateStart || dateKey >= linkedDateStart)
                        &&
                        (!linkedDateEnd || dateKey <= linkedDateEnd);

                }
            );

    }


    const search =
        recordSearch
            ? recordSearch.value
                .trim()
                .toLowerCase()

            : "";


    if (
        search
    ) {

        records =
            records.filter(
                function(record) {

                    return (

                        String(
                            record.cellName ||
                            ""
                        )
                        .toLowerCase()
                        .includes(
                            search
                        )

                        ||

                        String(
                            record.date ||
                            ""
                        )
                        .toLowerCase()
                        .includes(
                            search
                        )

                        ||

                        String(
                            getTypeLabel(
                                record.type
                            )
                        )
                        .toLowerCase()
                        .includes(
                            search
                        )

                        ||

                        JSON.stringify(
                            record.original ||
                            record
                        )
                        .toLowerCase()
                        .includes(
                            search
                        )

                    );

                }
            );

    }


    const selectedDate =
        recordDate
            ? recordDate.value
            : "";


    if (
        selectedDate
    ) {

        records =
            records.filter(
                function(record) {

                    return String(
                        record.date ||
                        ""
                    )
                    .startsWith(
                        selectedDate
                    );

                }
            );

    }


    records.sort(
        function(a, b) {

            const aRecordDate =
                a.date ||
                0;

            const bRecordDate =
                b.date ||
                0;

            const dateDifference =
                new Date(bRecordDate) -
                new Date(aRecordDate);

            if (dateDifference) {
                return dateDifference;
            }

            const aAddedAt =
                a.original?.created_at ||
                a.original?.createdAt ||
                0;

            const bAddedAt =
                b.original?.created_at ||
                b.original?.createdAt ||
                0;

            return (
                new Date(bAddedAt) -
                new Date(aAddedAt)
            );

        }
    );


    return records;

}


function applyDashboardRecordLink() {

    const params =
        new URLSearchParams(
            window.location.search
        );

    const type =
        params.get("type");

    const cellId =
        params.get("cellId");

    const start =
        params.get("start") || "";

    const end =
        params.get("end") || "";


    if (
        !["attendance", "report"].includes(type)
        ||
        !cellId
    ) {

        return;

    }


    linkedCellId =
        cellId;

    linkedDateStart =
        /^\d{4}-\d{2}-\d{2}$/.test(start)
            ? start
            : "";

    linkedDateEnd =
        /^\d{4}-\d{2}-\d{2}$/.test(end)
            ? end
            : "";

    currentType =
        type;

    if (recordSearch) {

        recordSearch.value =
            "";

    }

    if (recordDate) {

        recordDate.value =
            "";

    }

    recordTabs.forEach(
        function(tab) {

            tab.classList.toggle(
                "active",
                tab.dataset.type === type
            );

        }
    );


    const cell =
        cells.find(
            item =>
                String(
                    item.id ||
                    item.cell_id ||
                    ""
                ) === cellId
        );

    const cellName =
        cell?.name ||
        cell?.cell_name ||
        "selected cell";

    const dateRange =
        linkedDateStart && linkedDateEnd
            ? ` from ${formatDate(linkedDateStart)} to ${formatDate(linkedDateEnd)}`
            : "";

    const recordTypeLabel =
        type === "attendance"
            ? "attendance"
            : "weekly report";


    if (linkedRecordsNotice) {

        linkedRecordsNotice.hidden =
            false;

        linkedRecordsNotice.textContent =
            `Showing ${recordTypeLabel} records for ${cellName}${dateRange}. Use View to open a record's full details.`;

    }

    renderRecords();

    updateSummary(
        getFilteredRecords()
    );

    recordsTablePanel?.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}


function groupVisitorRecords(
    records
) {

    const displayRecords = [];

    const visitorGroups =
        new Map();


    records.forEach(
        function(record) {

            if (
                record.type !==
                "visitor"
            ) {

                displayRecords.push(
                    record
                );


                return;

            }


            const cellKey =
                record.cellId
                    ? String(
                        record.cellId
                    )
                    : String(
                        record.cellName ||
                        ""
                    )
                    .trim()
                    .toLowerCase();


            const dateKey =
                String(
                    record.date ||
                    ""
                )
                .slice(
                    0,
                    10
                );


            const groupKey =
                JSON.stringify([
                    dateKey,
                    cellKey,
                    dateKey
                        ? ""
                        : record.id
                ]);


            let group =
                visitorGroups.get(
                    groupKey
                );


            if (
                !group
            ) {

                group = {

                    type:
                        "visitor",

                    isVisitorGroup:
                        true,

                    date:
                        record.date,

                    cellName:
                        record.cellName,

                    visitors:
                        []

                };


                visitorGroups.set(
                    groupKey,
                    group
                );


                displayRecords.push(
                    group
                );

            }


            group.visitors.push(
                record
            );

        }
    );


    return displayRecords;

}


/* =====================================================
   TYPE LABEL
   ===================================================== */

function getTypeLabel(
    type
) {

    if (
        type ===
        "attendance"
    ) {

        return "Attendance";

    }


    if (
        type ===
        "report"
    ) {

        return "Weekly Report";

    }


    if (
        type ===
        "followup"
    ) {

        return "Follow-up";

    }


    if (
        type ===
        "evangelism"
    ) {

        return "Evangelism";

    }


    if (
        type ===
        "visitor"
    ) {

        return "Visitors";

    }


    return "Record";

}


/* =====================================================
   TYPE CLASS
   ===================================================== */

function getTypeClass(
    type
) {

    return `type-${type}`;

}


/* =====================================================
   FORMAT DATE
   ===================================================== */

function formatDate(
    date
) {

    if (
        !date
    ) {

        return "—";

    }


    const d =
        new Date(
            date
        );


    if (
        Number.isNaN(
            d.getTime()
        )
    ) {

        return String(
            date
        );

    }


    return d.toLocaleDateString(
        "en-GB"
    );

}


/* =====================================================
   DISPLAY VALUE
   ===================================================== */

function displayValue(
    value
) {

    if (
        value ===
            null ||

        value ===
            undefined ||

        String(
            value
        )
        .trim() ===
            ""
    ) {

        return "—";

    }


    return String(
        value
    )
    .trim();

}


/* =====================================================
   ESCAPE HTML
   ===================================================== */

function escapeHTML(
    value
) {

    return String(
        value ??
        ""
    )
    .replace(
        /&/g,
        "&amp;"
    )
    .replace(
        /</g,
        "&lt;"
    )
    .replace(
        />/g,
        "&gt;"
    )
    .replace(
        /"/g,
        "&quot;"
    )
    .replace(
        /'/g,
        "&#039;"
    );

}


function getReportPhotoPaths(
    report
) {

    const camelCasePaths =
        report?.photoPaths;

    const snakeCasePaths =
        report?.photo_paths;


    if (
        Array.isArray(camelCasePaths) &&
        camelCasePaths.length
    ) {

        return camelCasePaths.filter(
            function(path) {

                return typeof path === "string" && path.trim();

            }
        );

    }


    if (
        Array.isArray(snakeCasePaths)
    ) {

        return snakeCasePaths.filter(
            function(path) {

                return typeof path === "string" && path.trim();

            }
        );

    }


    return Array.isArray(camelCasePaths)
        ? camelCasePaths.filter(
            function(path) {

                return typeof path === "string" && path.trim();

            }
        )
        : [];

}


async function getRecordReportPhotoSignedUrl(
    path
) {

    if (
        !cmsRecordsSupabase
    ) {

        throw new Error(
            "Report photo storage is not available."
        );

    }


    const {
        data,
        error
    } =
        await cmsRecordsSupabase
            .storage
            .from(CMS_RECORD_REPORT_PHOTO_BUCKET)
            .createSignedUrl(
                path,
                3600
            );


    if (
        error
    ) {

        throw error;

    }


    if (
        !data?.signedUrl
    ) {

        throw new Error(
            "A report photo could not be loaded."
        );

    }


    return data.signedUrl;

}


function getFilteredMediaPhotoItems() {

    if (
        !recordsMediaCoordinator
    ) {

        return [];

    }


    const search =
        recordSearch
            ? recordSearch.value.trim().toLowerCase()
            : "";

    const selectedDate =
        recordDate
            ? recordDate.value
            : "";


    return weeklyReports.flatMap(
        function(report) {

            const paths =
                getReportPhotoPaths(report);

            const reportDate =
                report?.date ||
                report?.reportDate ||
                report?.report_date ||
                report?.createdAt ||
                report?.created_at ||
                "";

            const dateKey =
                String(reportDate).slice(0, 10);

            const cellId =
                report?.cellId ||
                report?.cell_id ||
                "";

            const cellName =
                report?.cellName ||
                report?.cell_name ||
                getCellName(cellId);


            if (
                selectedDate &&
                dateKey !== selectedDate
            ) {

                return [];

            }


            return paths
                .map(
                    function(path, index) {

                        return {
                            report,
                            reportId:
                                report?.id ||
                                "",
                            date:
                                reportDate,
                            dateKey,
                            cellName,
                            path,
                            index
                        };

                    }
                )
                .filter(
                    function(item) {

                        return !search || [
                            item.cellName,
                            item.date,
                            item.path
                        ].some(
                            function(value) {

                                return String(value || "")
                                    .toLowerCase()
                                    .includes(search);

                            }
                        );

                    }
                );

        }
    );

}


async function renderMediaLibrary() {

    if (
        !mediaLibraryGallery ||
        !recordsMediaCoordinator
    ) {

        return;

    }


    const renderVersion =
        ++recordsMediaRenderVersion;

    const items =
        getFilteredMediaPhotoItems();


    if (mediaLibraryCount) {

        mediaLibraryCount.textContent =
            `${items.length} photo${items.length === 1 ? "" : "s"} from weekly reports.`;

    }


    if (!items.length) {

        mediaLibraryGallery.innerHTML = `
            <p class="media-library-empty">
                No report photos match these filters.
            </p>
        `;

        return;

    }


    mediaLibraryGallery.innerHTML = `
        <p class="media-library-loading" role="status">
            Loading report photos...
        </p>
    `;


    const results =
        await Promise.allSettled(
            items.map(
                async function(item) {

                    return {
                        item,
                        url: await getRecordReportPhotoSignedUrl(item.path)
                    };

                }
            )
        );


    if (
        renderVersion !== recordsMediaRenderVersion ||
        currentType !== "media"
    ) {

        return;

    }


    let failedPhotos =
        0;

    const cards =
        results.map(
            function(result, index) {

                const fallbackItem =
                    items[index];

                if (result.status === "rejected") {

                    failedPhotos += 1;

                    console.error(
                        "CMS Records: media photo could not be loaded:",
                        result.reason
                    );

                    return `
                        <article class="media-library-card media-library-card-error">
                            <div class="media-library-photo-unavailable">
                                Photo unavailable
                            </div>
                            <div class="media-library-card-details">
                                <strong>${escapeHTML(
                                    fallbackItem.cellName
                                )}</strong>
                                <span>${escapeHTML(
                                    formatDate(fallbackItem.date)
                                )}</span>
                                <button
                                    type="button"
                                    class="media-library-report-button"
                                    data-media-report-id="${escapeHTML(
                                        fallbackItem.reportId
                                    )}"
                                >
                                    View report
                                </button>
                            </div>
                        </article>
                    `;

                }


                const {
                    item: photoItem,
                    url
                } = result.value;


                return `
                    <article class="media-library-card">
                        <a
                            class="media-library-photo-link"
                            href="${escapeHTML(url)}"
                            data-photo-viewer="true"
                            data-photo-name="${escapeHTML(
                                `${photoItem.cellName} - ${formatDate(photoItem.date)} - Photo ${photoItem.index + 1}`
                            )}"
                            data-download-name="meeting-photo-${photoItem.index + 1}"
                            aria-label="Open meeting photo from ${escapeHTML(photoItem.cellName)}"
                        >
                            <img
                                src="${escapeHTML(url)}"
                                alt="Meeting photo ${photoItem.index + 1} for ${escapeHTML(photoItem.cellName)}"
                                loading="lazy"
                            >
                        </a>
                        <div class="media-library-card-details">
                            <strong>${escapeHTML(photoItem.cellName)}</strong>
                            <span>${escapeHTML(formatDate(photoItem.date))}</span>
                            <button
                                type="button"
                                class="media-library-report-button"
                                data-media-report-id="${escapeHTML(photoItem.reportId)}"
                            >
                                View report
                            </button>
                        </div>
                    </article>
                `;

            }
        );


    const failureMessage =
        failedPhotos
            ? `
                <p class="media-library-error" role="alert">
                    ${failedPhotos} photo${failedPhotos === 1 ? "" : "s"} could not be loaded. Check your connection or access and try again.
                </p>
            `
            : "";


    mediaLibraryGallery.innerHTML =
        failureMessage +
        cards.join("");

}


/* =====================================================
   RENDER RECORDS
   ===================================================== */

function renderRecords() {

    if (
        currentType === "media"
    ) {

        if (!recordsMediaCoordinator) {

            currentType =
                "all";

        }

        else {

            if (recordsTablePanel) {

                recordsTablePanel.hidden =
                    true;

            }


            if (mediaLibraryPanel) {

                mediaLibraryPanel.hidden =
                    false;

            }


            if (recordSearch) {

                recordSearch.placeholder =
                    "Search photos, cells or reports...";

            }


            renderMediaLibrary();

            return;

        }

    }


    if (recordsTablePanel) {

        recordsTablePanel.hidden =
            false;

    }


    if (mediaLibraryPanel) {

        mediaLibraryPanel.hidden =
            true;

    }


    if (recordSearch) {

        recordSearch.placeholder =
            "Search records...";

    }


    if (
        !recordsTableBody
    ) {

        return;

    }


    const records =
        groupVisitorRecords(
            getFilteredRecords()
        );


    displayedVisitorGroups =
        [];


    recordsTableBody.innerHTML =
        "";


    if (
        recordCountText
    ) {

        recordCountText.textContent =

            `${records.length} record${
                records.length ===
                1
                    ? ""
                    : "s"
            }`;

    }


    if (
        !records.length
    ) {

        recordsTableBody.innerHTML = `

            <tr>

                <td
                    colspan="6"
                    class="empty-records"
                >

                    No saved records found.

                </td>

            </tr>

        `;


        return;

    }


    records.forEach(
        function(record) {

            const row =
                document.createElement(
                    "tr"
                );


            let summary =
                "Saved";


            let status =
                "Saved";


            /* =================================
               ATTENDANCE
               ================================= */

            if (
                record.type ===
                "attendance"
            ) {

                summary =

                    `${record.present} present / ` +

                    `${record.totalMembers} total — ` +

                    `${record.attendanceRate}%`;


                status =
                    "Saved";

            }


            /* =================================
               WEEKLY REPORT
               ================================= */

            else if (
                record.type ===
                "report"
            ) {

                summary =
                    record.activityDone ||
                    "Weekly cell report";


                status =
                    record.status;

            }


            /* =================================
               FOLLOW-UP
               ================================= */

            else if (
                record.type ===
                "followup"
            ) {

                summary =

                    `${displayValue(
                        record.memberName
                    )} — ` +

                    `${displayValue(
                        record.priority
                    )}`;


                status =
                    record.status;

            }


            /* =================================
               EVANGELISM
               ================================= */

            else if (
                record.type ===
                "evangelism"
            ) {

                summary =

                    `${record.peopleReached} reached — ` +

                    `${record.saved} saved`;


                status =
                    "Saved";

            }


            /* =================================
               VISITOR
               ================================= */

            else if (
                record.type ===
                "visitor"
            ) {

                if (
                    record.isVisitorGroup
                ) {

                    const visitorCount =
                        record.visitors.length;


                    summary =
                        `${visitorCount} visitor${
                            visitorCount === 1
                                ? ""
                                : "s"
                        }`;


                    const convertedCount =
                        record.visitors.filter(
                            visitor =>
                                visitor.convertedToMember
                        ).length;


                    status =
                        convertedCount ===
                            visitorCount
                            ? "Converted to Members"
                            : convertedCount
                                ? "Mixed Status"
                                : "Visitors";

                }

                else {

                    summary =

                        `${displayValue(
                            record.phone
                        )} • ` +

                        `${record.visitCount} visit${
                            Number(
                                record.visitCount
                            ) === 1
                                ? ""
                                : "s"
                        }`;


                    status =
                        record.convertedToMember
                            ? "Converted to Member"
                            : "Visitor";

                }

            }


            row.innerHTML = `

                <td>

                    <span
                        class="record-type ${getTypeClass(
                            record.type
                        )}"
                    >

                        ${escapeHTML(
                            getTypeLabel(
                                record.type
                            )
                        )}

                    </span>

                </td>


                <td>

                    ${escapeHTML(
                        formatDate(
                            record.date
                        )
                    )}

                </td>


                <td>

                    ${escapeHTML(
                        displayValue(
                            record.cellName
                        )
                    )}

                </td>


                <td>

                    ${escapeHTML(
                        displayValue(
                            summary
                        )
                    )}

                </td>


                <td>

                    <span
                        class="record-status"
                    >

                        ${escapeHTML(
                            displayValue(
                                status
                            )
                        )}

                    </span>

                </td>


                <td>

                    ${
                        record.isVisitorGroup
                            ? `
                                <button
                                    type="button"
                                    class="record-action view-action"
                                    onclick="viewVisitorGroup(${
                                        displayedVisitorGroups.push(
                                            record
                                        ) - 1
                                    })"
                                >
                                    View Visitors
                                </button>
                            `
                            : `
                                <button
                                    type="button"
                                    class="record-action view-action"
                                    onclick="viewRecord(
                                        '${record.type}',
                                        '${escapeHTML(
                                            String(
                                                record.id
                                            )
                                        )}'
                                    )"
                                >
                                    View
                                </button>


                                <button
                                    type="button"
                                    class="record-action download-action"
                                    onclick="printRecord(
                                        '${record.type}',
                                        '${escapeHTML(
                                            String(
                                                record.id
                                            )
                                        )}'
                                    )"
                                >
                                    Print / Save PDF
                                </button>
                            `
                    }


                    ${
                        record.type ===
                        "visitor"

                            ? ""

                            : `

                                <button
                                    type="button"
                                    class="record-action delete-action"
                                    onclick="deleteRecord(
                                        '${record.type}',
                                        '${escapeHTML(
                                            String(
                                                record.id
                                            )
                                        )}'
                                    )"
                                >
                                    Delete
                                </button>

                            `
                    }

                </td>

            `;


            recordsTableBody.appendChild(
                row
            );

        }
    );

}


/* =====================================================
   SUMMARY
   ===================================================== */

function updateSummary(
    filteredRecords =
        getFilteredRecords()
) {

    const allRecords =
        getAllRecords();


    const visitors =
        allRecords.filter(
            record =>
                record.type ===
                "visitor"
        );


    if (
        totalRecords
    ) {

        totalRecords.textContent =
            allRecords.length;

    }


    if (
        totalAttendance
    ) {

        totalAttendance.textContent =
            attendanceRecords.length;

    }


    if (
        totalReports
    ) {

        totalReports.textContent =
            weeklyReports.length;

    }


    if (
        totalFollowUps
    ) {

        totalFollowUps.textContent =
            followUps.length;

    }


    if (
        totalEvangelism
    ) {

        totalEvangelism.textContent =
            evangelismRecords.length;

    }


    if (
        totalVisitors
    ) {

        totalVisitors.textContent =
            visitors.length;

    }


    if (
        recordCountText
    ) {

        if (
            currentType === "media"
        ) {

            const photoCount =
                getFilteredMediaPhotoItems().length;

            recordCountText.textContent =
                `${photoCount} photo${photoCount === 1 ? "" : "s"}`;

        }

        else {

            const displayedRecordCount =
                groupVisitorRecords(
                    filteredRecords
                ).length;


            recordCountText.textContent =

                `${displayedRecordCount} record${
                    displayedRecordCount ===
                    1
                        ? ""
                        : "s"
                }`;

        }

    }


    if (
        latestRecord
    ) {

        const sorted =
            allRecords
                .slice()
                .sort(
                    function(a, b) {

                        return (

                            new Date(
                                b.date ||
                                0
                            )

                            -

                            new Date(
                                a.date ||
                                0
                            )

                        );

                    }
                );


        const latest =
            sorted[0];


        latestRecord.textContent =

            latest

                ? formatDate(
                    latest.date
                )

                : "—";

    }

}


/* =====================================================
   FIND RECORD
   ===================================================== */

function findRecord(
    type,
    id
) {

    return getAllRecords()
        .find(
            function(record) {

                return (

                    record.type ===
                    type

                    &&

                    String(
                        record.id
                    ) ===
                    String(
                        id
                    )

                );

            }
        );

}


/* =====================================================
   VIEW RECORD
   ===================================================== */

function viewRecord(
    type,
    id
) {

    const record =
        findRecord(
            type,
            id
        );


    if (
        !record
    ) {

        alert(
            "Record could not be found."
        );


        return;

    }


    selectedRecord =
        record;


    if (
        downloadRecordButton
    ) {

        downloadRecordButton.hidden =
            false;

    }


    if (
        printRecordButton
    ) {

        printRecordButton.hidden =
            false;

    }


    if (
        type ===
        "attendance"
    ) {

        showAttendanceDetails(
            record
        );

    }


    else if (
        type ===
        "report"
    ) {

        showReportDetails(
            record
        );

        if (
            recordReportModal
        ) {

            recordReportModal.classList.add(
                "show"
            );

        }


        return;

    }


    else if (
        type ===
        "followup"
    ) {

        showFollowUpDetails(
            record
        );

    }


    else if (
        type ===
        "evangelism"
    ) {

        showEvangelismDetails(
            record
        );

    }


    else if (
        type ===
        "visitor"
    ) {

        showVisitorDetails(
            record
        );

    }


    if (
        recordModal
    ) {

        recordModal.classList.add(
            "show"
        );

    }

}


function viewVisitorGroup(
    groupIndex
) {

    const group =
        displayedVisitorGroups[
            groupIndex
        ];


    if (
        !group
    ) {

        alert(
            "Visitor group could not be found."
        );


        return;

    }


    selectedRecord =
        null;


    if (
        modalRecordTitle
    ) {

        modalRecordTitle.textContent =
            `${group.visitors.length} Visitors`;

    }


    if (
        downloadRecordButton
    ) {

        downloadRecordButton.hidden =
            true;

    }


    if (
        printRecordButton
    ) {

        printRecordButton.hidden =
            true;

    }


    if (
        recordDetails
    ) {

        recordDetails.innerHTML = `

            <div class="detail-section">

                <h3>
                    ${escapeHTML(
                        displayValue(
                            group.cellName
                        )
                    )} — ${escapeHTML(
                        formatDate(
                            group.date
                        )
                    )}
                </h3>

                <div class="table-container">

                    <table>

                        <thead>

                            <tr>

                                <th>Name</th>
                                <th>Phone</th>
                                <th>Visits</th>
                                <th>Details</th>

                            </tr>

                        </thead>

                        <tbody>

                            ${group.visitors
                                .map(
                                    function(visitor, visitorIndex) {

                                        return `

                                            <tr>

                                                <td>
                                                    ${escapeHTML(
                                                        displayValue(
                                                            visitor.name
                                                        )
                                                    )}
                                                </td>

                                                <td>
                                                    ${escapeHTML(
                                                        displayValue(
                                                            visitor.phone
                                                        )
                                                    )}
                                                </td>

                                                <td>
                                                    ${escapeHTML(
                                                        displayValue(
                                                            visitor.visitCount
                                                        )
                                                    )}
                                                </td>

                                                <td>
                                                    <button
                                                        type="button"
                                                        class="record-action view-action"
                                                        onclick="viewVisitorInGroup(
                                                            ${groupIndex},
                                                            ${visitorIndex}
                                                        )"
                                                    >
                                                        View
                                                    </button>
                                                </td>

                                            </tr>

                                        `;

                                    }
                                )
                                .join("")}

                        </tbody>

                    </table>

                </div>

            </div>

        `;

    }


    if (
        recordModal
    ) {

        recordModal.classList.add(
            "show"
        );

    }

}


function viewVisitorInGroup(
    groupIndex,
    visitorIndex
) {

    const visitor =
        displayedVisitorGroups[
            groupIndex
        ]?.visitors[
            visitorIndex
        ];


    if (
        !visitor
    ) {

        alert(
            "Visitor record could not be found."
        );


        return;

    }


    viewRecord(
        "visitor",
        visitor.id
    );

}


/* =====================================================
   ATTENDANCE DETAILS
   ===================================================== */

function showAttendanceDetails(
    record
) {

    if (
        modalRecordTitle
    ) {

        modalRecordTitle.textContent =
            "Attendance Record";

    }


    const entries = [];


    (
        record?.original?.members ||

        record?.original?.entries ||

        record?.original?.attendance ||

        record?.memberEntries ||

        []
    )
    .forEach(
        function(entry) {

            entries.push(
                buildMemberEntry(
                    entry
                )
            );

        }
    );


    (
        record?.original?.visitors ||
        []
    )
    .forEach(
        function(visitor) {

            entries.push(
                buildVisitorEntry(
                    visitor
                )
            );

        }
    );


    if (
        entries.length ===
        0
    ) {

        (
            record?.entries ||
            []
        )
        .forEach(
            function(entry) {

                entries.push(
                    entry.type ===
                        "Member"

                        ? buildMemberEntry(
                            entry
                        )

                        : buildVisitorEntry(
                            entry
                        )
                );

            }
        );

    }


    const memberRows =
        entries
            .map(
                function(entry) {

                    return `

                        <tr>

                            <td>

                                ${escapeHTML(
                                    displayValue(
                                        entry.name
                                    )
                                )}

                            </td>

                            <td>

                                ${escapeHTML(
                                    displayValue(
                                        entry.phone
                                    )
                                )}

                            </td>

                            <td>

                                ${escapeHTML(
                                    displayValue(
                                        entry.year
                                    )
                                )}

                            </td>

                            <td>

                                ${escapeHTML(
                                    displayValue(
                                        entry.combination
                                    )
                                )}

                            </td>

                            <td>

                                ${escapeHTML(
                                    displayValue(
                                        entry.association ||
                                        "—"
                                    )
                                )}

                            </td>

                            <td>

                                ${escapeHTML(
                                    displayValue(
                                        entry.status
                                    )
                                )}

                            </td>

                            <td>

                                ${escapeHTML(
                                    displayValue(
                                        entry.type
                                    )
                                )}

                            </td>

                        </tr>

                    `;

                }
            )
            .join(
                ""
            );


    if (
        recordDetails
    ) {

        recordDetails.innerHTML = `

            <div
                class="detail-section"
            >

                <h3>
                    Meeting Information
                </h3>


                <div
                    class="detail-grid"
                >

                    <div
                        class="detail-item"
                    >

                        <strong>
                            Cell
                        </strong>

                        ${escapeHTML(
                            displayValue(
                                record.cellName
                            )
                        )}

                    </div>


                    <div
                        class="detail-item"
                    >

                        <strong>
                            Date
                        </strong>

                        ${escapeHTML(
                            formatDate(
                                record.date
                            )
                        )}

                    </div>


                    <div
                        class="detail-item"
                    >

                        <strong>
                            Total People
                        </strong>

                        ${
                            record.totalMembers +
                            record.visitors
                        }

                    </div>


                    <div
                        class="detail-item"
                    >

                        <strong>
                            Attendance Rate
                        </strong>

                        ${record.attendanceRate}%

                    </div>

                </div>

            </div>


            <div
                class="detail-section"
            >

                <h3>
                    Attendance Summary
                </h3>


                <div
                    class="detail-grid"
                >

                    <div
                        class="detail-item"
                    >

                        <strong>
                            Present
                        </strong>

                        ${record.present}

                    </div>


                    <div
                        class="detail-item"
                    >

                        <strong>
                            Absent
                        </strong>

                        ${record.absent}

                    </div>


                    <div
                        class="detail-item"
                    >

                        <strong>
                            Excused
                        </strong>

                        ${record.excused}

                    </div>


                    <div
                        class="detail-item"
                    >

                        <strong>
                            Late
                        </strong>

                        ${record.late}

                    </div>


                    <div
                        class="detail-item"
                    >

                        <strong>
                            Visitors / Newcomers
                        </strong>

                        ${record.visitors}

                    </div>

                </div>

            </div>


            <div
                class="detail-section"
            >

                <h3>
                    Attendance Details
                </h3>


                <div
                    style="overflow-x:auto"
                >

                    <table>

                        <thead>

                            <tr>

                                <th>
                                    Person
                                </th>

                                <th>
                                    Phone
                                </th>

                                <th>
                                    Year
                                </th>

                                <th>
                                    Combination
                                </th>

                                <th>
                                    Association / Belongs To
                                </th>

                                <th>
                                    Status
                                </th>

                                <th>
                                    Type
                                </th>

                            </tr>

                        </thead>


                        <tbody>

                            ${
                                memberRows ||

                                `
                                    <tr>

                                        <td
                                            colspan="7"
                                        >
                                            No attendance details available.
                                        </td>

                                    </tr>
                                `
                            }

                        </tbody>

                    </table>

                </div>

            </div>

        `;

    }

}


/* =====================================================
   WEEKLY REPORT DETAILS
   ===================================================== */

function showReportDetails(
    record
) {

    if (
        !recordReportContent
    ) {

        return;

    }


    const report =
        record.original || {};


    if (
        recordReportSubtitle
    ) {

        recordReportSubtitle.textContent =
            `${displayValue(record.cellName)} • ${formatDate(record.date)}`;

    }


    const matchingAttendance =
        getAllRecords().find(
            function(item) {

                return (
                    item.type === "attendance" &&
                    String(item.cellId) === String(record.cellId) &&
                    formatDate(item.date) === formatDate(record.date)
                );

            }
        );


    const attendance =
        getReportAttendanceSummary(
            record,
            matchingAttendance
        );


    function reportSection(
        title,
        value
    ) {

        const text =
            displayValue(value) === "—"
                ? "No information provided."
                : displayValue(value);


        return `
            <div class="view-report-section">
                <h3>${escapeHTML(title)}</h3>
                <p>${escapeHTML(text)}</p>
            </div>
        `;

    }


    recordReportContent.innerHTML = `
        <div class="report-view-header">
            <div>
                <span class="view-label">CELL</span>
                <strong>${escapeHTML(displayValue(record.cellName))}</strong>
            </div>
            <div>
                <span class="view-label">DATE</span>
                <strong>${escapeHTML(formatDate(record.date))}</strong>
            </div>
            <div>
                <span class="view-label">LOCATION</span>
                <strong>${escapeHTML(displayValue(record.meetingLocation))}</strong>
            </div>
            <div>
                <span class="view-label">STATUS</span>
                <strong>${escapeHTML(displayValue(record.status))}</strong>
            </div>
        </div>

        <div class="view-attendance">
            <h3>Attendance</h3>
            <div class="view-attendance-grid">
                <div><span>Total</span><strong>${attendance.total}</strong></div>
                <div><span>Members</span><strong>${attendance.membersTotal}</strong></div>
                <div><span>Present</span><strong>${attendance.present}</strong></div>
                <div><span>Absent</span><strong>${attendance.absent}</strong></div>
                <div><span>Late</span><strong>${attendance.late}</strong></div>
                <div><span>Excused</span><strong>${attendance.excused}</strong></div>
                <div><span>Visitors / Newcomers</span><strong>${attendance.visitorTotal}</strong></div>
                <div><span>Rate</span><strong>${attendance.rate}%</strong></div>
            </div>
        </div>

        ${reportSection("Members' Life", record.membersLife)}
        ${reportSection("Activity Done", record.activityDone)}
        ${reportSection("Challenges / Needs", record.challenges)}
        ${reportSection("Follow-up Needed", record.followUp)}
        ${reportSection("Next Week's Plan", record.nextWeekPlan)}
        ${reportSection("Additional Comments", record.comments)}

        <div class="records-report-photo-container"></div>

        <div class="report-meta">
            <div><strong>Created:</strong> ${report.createdAt || report.created_at ? escapeHTML(new Date(report.createdAt || report.created_at).toLocaleString("en-GB")) : "—"}</div>
            <div><strong>Last Updated:</strong> ${report.updatedAt || report.updated_at ? escapeHTML(new Date(report.updatedAt || report.updated_at).toLocaleString("en-GB")) : "—"}</div>
            <div><strong>Submitted:</strong> ${report.submittedAt || report.submitted_at ? escapeHTML(new Date(report.submittedAt || report.submitted_at).toLocaleString("en-GB")) : "Not submitted"}</div>
        </div>
    `;


    loadRecordReportPhotos(record);

}


async function loadRecordReportPhotos(
    record
) {

    const paths =
        getReportPhotoPaths(
            record.original
        );


    if (
        !Array.isArray(paths) ||
        paths.length === 0
    ) {

        return;

    }


    try {

        const urls =
            await Promise.all(
                paths
                    .map(
                        function(path) {

                            return getRecordReportPhotoSignedUrl(path);

                        }
                    )
            );


        const photoContainer =
            recordReportContent?.querySelector(
                ".records-report-photo-container"
            );


        if (
            selectedRecord !== record ||
            !photoContainer
        ) {

            return;

        }


        const photos =
            urls.map(
                function(url, index) {

                    return `
                        <figure>
                            <a
                                href="${escapeHTML(url)}"
                                data-photo-viewer="true"
                                data-photo-name="Meeting photo ${index + 1}"
                                data-download-name="meeting-photo-${index + 1}"
                                aria-label="View meeting photo ${index + 1}"
                            >
                                <img
                                    src="${escapeHTML(url)}"
                                    alt="Weekly report photo ${index + 1}"
                                >
                            </a>
                            <figcaption>Photo ${index + 1}</figcaption>
                        </figure>
                    `;

                }
            )
            .join("");


        photoContainer.innerHTML =
            `
                <section class="records-report-photo-section">
                    <h2>Meeting Photos</h2>
                    <p class="records-photo-viewer-hint">Select a photo to zoom, browse or download it.</p>
                    <div class="records-report-photo-gallery">${photos}</div>
                </section>
            `;

    }

    catch (error) {

        console.error(
            "CMS Records report photo display error:",
            error
        );


        const photoContainer =
            recordReportContent?.querySelector(
                ".records-report-photo-container"
            );


        if (
            selectedRecord === record &&
            photoContainer
        ) {

            photoContainer.innerHTML =
                `
                    <section class="records-report-photo-section" role="alert">
                        <h2>Meeting Photos</h2>
                        <p>Saved photos could not be loaded. Please check your connection or access and try again.</p>
                    </section>
                `;

        }

    }

}


function getReportAttendanceSummary(
    report,
    attendanceRecord
) {

    const source =
        report.original?.attendance ||
        report.original?.attendanceSummary ||
        {};


    const entries =
        attendanceRecord?.entries || [];


    const memberEntries =
        attendanceRecord?.memberEntries || [];


    const countStatuses =
        entries.reduce(
            function(counts, entry) {

                const status =
                    normalizeStatus(entry.status);


                if (
                    Object.prototype.hasOwnProperty.call(
                        counts,
                        status
                    )
                ) {

                    counts[status]++;

                }


                return counts;

            },
            {
                present: 0,
                absent: 0,
                late: 0,
                excused: 0
            }
        );


    const membersTotal =
        attendanceRecord
            ? memberEntries.length
            : Number(
                source.membersTotal ??
                source.totalMembers ??
                source.members_total ??
                0
            ) || 0;


    const visitorTotal =
        attendanceRecord
            ? Number(attendanceRecord.visitors) || 0
            : Number(
                source.visitorTotal ??
                source.visitors ??
                source.visitor_total ??
                0
            ) || 0;


    const present =
        attendanceRecord
            ? countStatuses.present
            : Number(source.present) || 0;


    const absent =
        attendanceRecord
            ? countStatuses.absent
            : Number(source.absent) || 0;


    const late =
        attendanceRecord
            ? countStatuses.late
            : Number(source.late) || 0;


    const excused =
        attendanceRecord
            ? countStatuses.excused
            : Number(source.excused) || 0;


    return {
        total:
            Number(source.total) ||
            membersTotal + visitorTotal,
        membersTotal,
        visitorTotal,
        present,
        absent,
        late,
        excused,
        rate:
            attendanceRecord
                ? attendanceRecord.attendanceRate
                : Number(source.rate ?? source.attendanceRate) || 0
    };

}


/* =====================================================
   FOLLOW-UP DETAILS
   ===================================================== */

function showFollowUpDetails(
    record
) {

    if (
        modalRecordTitle
    ) {

        modalRecordTitle.textContent =
            "Follow-up Record";

    }


    if (
        recordDetails
    ) {

        recordDetails.innerHTML = `

            <div
                class="detail-section"
            >

                <h3>
                    Follow-up Information
                </h3>


                <div
                    class="detail-grid"
                >

                    <div
                        class="detail-item"
                    >

                        <strong>
                            Cell
                        </strong>

                        ${escapeHTML(
                            displayValue(
                                record.cellName
                            )
                        )}

                    </div>


                    <div
                        class="detail-item"
                    >

                        <strong>
                            Date
                        </strong>

                        ${escapeHTML(
                            formatDate(
                                record.date
                            )
                        )}

                    </div>


                    <div
                        class="detail-item"
                    >

                        <strong>
                            Member
                        </strong>

                        ${escapeHTML(
                            displayValue(
                                record.memberName
                            )
                        )}

                    </div>


                    <div
                        class="detail-item"
                    >

                        <strong>
                            Phone
                        </strong>

                        ${escapeHTML(
                            displayValue(
                                record.memberPhone
                            )
                        )}

                    </div>


                    <div
                        class="detail-item"
                    >

                        <strong>
                            Reason / Subject
                        </strong>

                        ${escapeHTML(
                            displayValue(
                                record.reason
                            )
                        )}

                    </div>


                    <div
                        class="detail-item"
                    >

                        <strong>
                            Priority
                        </strong>

                        ${escapeHTML(
                            displayValue(
                                record.priority
                            )
                        )}

                    </div>


                    <div
                        class="detail-item"
                    >

                        <strong>
                            Status
                        </strong>

                        ${escapeHTML(
                            displayValue(
                                record.status
                            )
                        )}

                    </div>


                    <div
                        class="detail-item"
                    >

                        <strong>
                            Assigned To
                        </strong>

                        ${escapeHTML(
                            displayValue(
                                resolveAssignedToName(
                                    record.assignedTo,
                                    record.assignedToName
                                )
                            )
                        )}

                    </div>

                </div>

            </div>


            <div
                class="detail-section"
            >

                <h3>
                    Details
                </h3>

                <p>

                    ${escapeHTML(
                        displayValue(
                            record.details
                        )
                    )}

                </p>

            </div>


            <div
                class="detail-section"
            >

                <h3>
                    Action Taken
                </h3>

                <p>

                    ${escapeHTML(
                        displayValue(
                            record.actionTaken
                        )
                    )}

                </p>

            </div>


            <div
                class="detail-section"
            >

                <h3>
                    Next Action
                </h3>

                <p>

                    ${escapeHTML(
                        displayValue(
                            record.nextAction
                        )
                    )}

                </p>

            </div>

        `;

    }

}


/* =====================================================
   EVANGELISM DETAILS
   ===================================================== */

function showEvangelismDetails(
    record
) {

    if (
        modalRecordTitle
    ) {

        modalRecordTitle.textContent =
            "Evangelism Record";

    }


    if (
        recordDetails
    ) {

        recordDetails.innerHTML = `

            <div
                class="detail-section"
            >

                <h3>
                    Evangelism Information
                </h3>


                <div
                    class="detail-grid"
                >

                    <div
                        class="detail-item"
                    >

                        <strong>
                            Cell
                        </strong>

                        ${escapeHTML(
                            displayValue(
                                record.cellName
                            )
                        )}

                    </div>


                    <div
                        class="detail-item"
                    >

                        <strong>
                            Date
                        </strong>

                        ${escapeHTML(
                            formatDate(
                                record.date
                            )
                        )}

                    </div>


                    <div
                        class="detail-item"
                    >

                        <strong>
                            Leader
                        </strong>

                        ${escapeHTML(
                            displayValue(
                                record.leaderName
                            )
                        )}

                    </div>


                    <div
                        class="detail-item"
                    >

                        <strong>
                            Type
                        </strong>

                        ${escapeHTML(
                            displayValue(
                                record.evangelismType
                            )
                        )}

                    </div>


                    <div
                        class="detail-item"
                    >

                        <strong>
                            Location
                        </strong>

                        ${escapeHTML(
                            displayValue(
                                record.location
                            )
                        )}

                    </div>


                    <div
                        class="detail-item"
                    >

                        <strong>
                            People Reached
                        </strong>

                        ${record.peopleReached}

                    </div>


                    <div
                        class="detail-item"
                    >

                        <strong>
                            New People
                        </strong>

                        ${record.newPeople}

                    </div>


                    <div
                        class="detail-item"
                    >

                        <strong>
                            Saved
                        </strong>

                        ${record.saved}

                    </div>


                    <div
                        class="detail-item"
                    >

                        <strong>
                            In Progress
                        </strong>

                        ${record.inProgress}

                    </div>


                    <div
                        class="detail-item"
                    >

                        <strong>
                            Interested
                        </strong>

                        ${record.interested}

                    </div>


                    <div
                        class="detail-item"
                    >

                        <strong>
                            Follow-up Needed
                        </strong>

                        ${record.followUpNeeded}

                    </div>


                    <div
                        class="detail-item"
                    >

                        <strong>
                            Not Yet
                        </strong>

                        ${record.notYet}

                    </div>

                </div>

            </div>


            <div
                class="detail-section"
            >

                <h3>
                    Details
                </h3>

                <p>

                    ${escapeHTML(
                        displayValue(
                            record.details
                        )
                    )}

                </p>

            </div>


            <div
                class="detail-section"
            >

                <h3>
                    Next Action
                </h3>

                <p>

                    ${escapeHTML(
                        displayValue(
                            record.nextAction
                        )
                    )}

                </p>

            </div>

        `;

    }

}


/* =====================================================
   VISITOR DETAILS
   ===================================================== */

function showVisitorDetails(
    record
) {

    if (
        modalRecordTitle
    ) {

        modalRecordTitle.textContent =
            "Visitor Record";

    }


    const visits =

        visitorVisitRecords

            .filter(
                function(visit) {

                    return (
                        String(
                            visit?.visitor_id
                        ) ===
                        String(
                            record.id
                        )
                    );

                }
            )

            .sort(
                function(a, b) {

                    return (

                        new Date(
                            b.visit_date ||
                            0
                        )

                        -

                        new Date(
                            a.visit_date ||
                            0
                        )

                    );

                }
            );


    const visitRows =

        visits.length

            ?

                visits
                    .map(
                        function(visit) {

                            return `

                                <tr>

                                    <td>

                                        ${escapeHTML(
                                            formatDate(
                                                visit.visit_date
                                            )
                                        )}

                                    </td>


                                    <td>

                                        ${escapeHTML(
                                            displayValue(
                                                getCellName(
                                                    visit.cell_id
                                                )
                                            )
                                        )}

                                    </td>


                                    <td>

                                        ${escapeHTML(
                                            displayValue(
                                                visit.status
                                            )
                                        )}

                                    </td>

                                </tr>

                            `;

                        }
                    )
                    .join("")

            :

                `

                    <tr>

                        <td
                            colspan="3"
                        >

                            No visit history found.

                        </td>

                    </tr>

                `;


    if (
        recordDetails
    ) {

        recordDetails.innerHTML = `

            <div
                class="detail-section"
            >

                <h3>
                    Visitor Information
                </h3>


                <div
                    class="detail-grid"
                >

                    <div
                        class="detail-item"
                    >

                        <strong>
                            Name
                        </strong>

                        ${escapeHTML(
                            displayValue(
                                record.name
                            )
                        )}

                    </div>


                    <div
                        class="detail-item"
                    >

                        <strong>
                            Phone
                        </strong>

                        ${escapeHTML(
                            displayValue(
                                record.phone
                            )
                        )}

                    </div>


                    <div
                        class="detail-item"
                    >

                        <strong>
                            Year
                        </strong>

                        ${escapeHTML(
                            displayValue(
                                record.year
                            )
                        )}

                    </div>


                    <div
                        class="detail-item"
                    >

                        <strong>
                            Combination
                        </strong>

                        ${escapeHTML(
                            displayValue(
                                record.combination
                            )
                        )}

                    </div>


                    <div
                        class="detail-item"
                    >

                        <strong>
                            Association
                        </strong>

                        ${escapeHTML(
                            displayValue(
                                record.association
                            )
                        )}

                    </div>


                    <div
                        class="detail-item"
                    >

                        <strong>
                            Cell
                        </strong>

                        ${escapeHTML(
                            displayValue(
                                record.cellName
                            )
                        )}

                    </div>


                    <div
                        class="detail-item"
                    >

                        <strong>
                            First Visit
                        </strong>

                        ${escapeHTML(
                            formatDate(
                                record.firstVisit
                            )
                        )}

                    </div>


                    <div
                        class="detail-item"
                    >

                        <strong>
                            Last Visit
                        </strong>

                        ${escapeHTML(
                            formatDate(
                                record.lastVisit
                            )
                        )}

                    </div>


                    <div
                        class="detail-item"
                    >

                        <strong>
                            Total Visits
                        </strong>

                        ${escapeHTML(
                            displayValue(
                                record.visitCount
                            )
                        )}

                    </div>


                    <div
                        class="detail-item"
                    >

                        <strong>
                            Status
                        </strong>

                        ${escapeHTML(
                            record.convertedToMember
                                ? "Converted to Member"
                                : "Visitor"
                        )}

                    </div>

                </div>

            </div>


            <div
                class="detail-section"
            >

                <h3>
                    Visit History
                </h3>


                <div
                    style="overflow-x:auto"
                >

                    <table>

                        <thead>

                            <tr>

                                <th>
                                    Date
                                </th>

                                <th>
                                    Cell
                                </th>

                                <th>
                                    Status
                                </th>

                            </tr>

                        </thead>


                        <tbody>

                            ${visitRows}

                        </tbody>

                    </table>

                </div>

            </div>

        `;

    }

}


/* =====================================================
   CLOSE MODAL
   ===================================================== */

function closeRecordsModal() {

    if (
        recordModal
    ) {

        recordModal.classList.remove(
            "show"
        );

    }


    selectedRecord =
        null;

}


if (
    closeRecordModal
) {

    closeRecordModal.addEventListener(
        "click",
        closeRecordsModal
    );

}


if (
    closeRecordButton
) {

    closeRecordButton.addEventListener(
        "click",
        closeRecordsModal
    );

}


function closeRecordReportView() {

    if (
        recordReportModal
    ) {

        recordReportModal.classList.remove(
            "show"
        );

    }


    selectedRecord =
        null;

}


if (
    closeRecordReportModal
) {

    closeRecordReportModal.addEventListener(
        "click",
        closeRecordReportView
    );

}


if (
    closeRecordReportButton
) {

    closeRecordReportButton.addEventListener(
        "click",
        closeRecordReportView
    );

}


if (
    recordReportModal
) {

    recordReportModal.addEventListener(
        "click",
        function(event) {

            if (
                event.target ===
                recordReportModal
            ) {

                closeRecordReportView();

            }

        }
    );

}


if (
    printRecordReportButton
) {

    printRecordReportButton.addEventListener(
        "click",
        function() {

            if (
                selectedRecord?.type === "report"
            ) {

                printRecord(
                    selectedRecord.type,
                    selectedRecord.id
                );

            }

        }
    );

}


if (
    saveRecordReportButton
) {

    saveRecordReportButton.addEventListener(
        "click",
        function() {

            if (
                selectedRecord?.type === "report"
            ) {

                printRecord(
                    selectedRecord.type,
                    selectedRecord.id
                );

            }

        }
    );

}


if (
    recordModal
) {

    recordModal.addEventListener(
        "click",
        function(event) {

            if (
                event.target ===
                recordModal
            ) {

                closeRecordsModal();

            }

        }
    );

}


/* =====================================================
   CSV ESCAPE
   ===================================================== */

function csvEscape(
    value
) {

    const text =
        String(
            value ??
            ""
        );


    return `"${text.replace(
        /"/g,
        '""'
    )}"`;

}


/* =====================================================
   DOWNLOAD RECORD
   ===================================================== */

function downloadRecord(
    type,
    id
) {

    const record =
        findRecord(
            type,
            id
        );


    if (
        !record
    ) {

        alert(
            "Record could not be found."
        );


        return;

    }


    const rows = [];


    rows.push([
        "Record Type",
        getTypeLabel(
            record.type
        )
    ]);


    rows.push([
        "Cell",
        record.cellName
    ]);


    rows.push([
        "Date",
        formatDate(
            record.date
        )
    ]);


    if (
        type ===
        "attendance"
    ) {

        rows.push([
            "Total People",
            record.totalMembers +
            record.visitors
        ]);


        rows.push([
            "Present",
            record.present
        ]);


        rows.push([
            "Absent",
            record.absent
        ]);


        rows.push([
            "Excused",
            record.excused
        ]);


        rows.push([
            "Late",
            record.late
        ]);


        rows.push([
            "Visitors / Newcomers",
            record.visitors
        ]);


        rows.push([
            "Attendance Rate",
            `${record.attendanceRate}%`
        ]);


        rows.push([]);


        rows.push([
            "Person",
            "Phone",
            "Year",
            "Combination",
            "Association",
            "Status",
            "Type"
        ]);


        (
            record.entries ||
            []
        )
        .forEach(
            function(entry) {

                rows.push([

                    displayValue(
                        entry.name
                    ),

                    displayValue(
                        entry.phone
                    ),

                    displayValue(
                        entry.year
                    ),

                    displayValue(
                        entry.combination
                    ),

                    displayValue(
                        entry.association
                    ),

                    displayValue(
                        entry.status
                    ),

                    displayValue(
                        entry.type
                    )

                ]);

            }
        );

    }


    else if (
        type ===
        "report"
    ) {

        rows.push([
            "Status",
            record.status
        ]);


        rows.push([
            "Meeting Location",
            record.meetingLocation
        ]);


        rows.push([
            "Attendance",
            record.attendance
        ]);


        rows.push([
            "Members' Life",
            record.membersLife
        ]);


        rows.push([
            "Activity Done",
            record.activityDone
        ]);


        rows.push([
            "Challenges / Needs",
            record.challenges
        ]);


        rows.push([
            "Follow-up Needed",
            record.followUp
        ]);


        rows.push([
            "Next Week's Plan",
            record.nextWeekPlan
        ]);


        rows.push([
            "Additional Comments",
            record.comments
        ]);

    }


    else if (
        type ===
        "followup"
    ) {

        rows.push([
            "Member",
            record.memberName
        ]);


        rows.push([
            "Phone",
            record.memberPhone
        ]);


        rows.push([
            "Reason",
            record.reason
        ]);


        rows.push([
            "Priority",
            record.priority
        ]);


        rows.push([
            "Status",
            record.status
        ]);


        rows.push([
            "Assigned To",
            resolveAssignedToName(
                record.assignedTo,
                record.assignedToName
            )
        ]);


        rows.push([
            "Details",
            record.details
        ]);


        rows.push([
            "Action Taken",
            record.actionTaken
        ]);


        rows.push([
            "Next Action",
            record.nextAction
        ]);

    }


    else if (
        type ===
        "evangelism"
    ) {

        rows.push([
            "Leader",
            record.leaderName
        ]);


        rows.push([
            "Type",
            record.evangelismType
        ]);


        rows.push([
            "Location",
            record.location
        ]);


        rows.push([
            "People Reached",
            record.peopleReached
        ]);


        rows.push([
            "New People",
            record.newPeople
        ]);


        rows.push([
            "Saved",
            record.saved
        ]);


        rows.push([
            "In Progress",
            record.inProgress
        ]);


        rows.push([
            "Interested",
            record.interested
        ]);


        rows.push([
            "Follow-up Needed",
            record.followUpNeeded
        ]);


        rows.push([
            "Not Yet",
            record.notYet
        ]);


        rows.push([
            "Details",
            record.details
        ]);


        rows.push([
            "Next Action",
            record.nextAction
        ]);

    }


    else if (
        type ===
        "visitor"
    ) {

        rows.push([
            "Name",
            record.name
        ]);


        rows.push([
            "Phone",
            record.phone
        ]);


        rows.push([
            "Year",
            record.year
        ]);


        rows.push([
            "Combination",
            record.combination
        ]);


        rows.push([
            "Association",
            record.association
        ]);


        rows.push([
            "First Visit",
            formatDate(
                record.firstVisit
            )
        ]);


        rows.push([
            "Last Visit",
            formatDate(
                record.lastVisit
            )
        ]);


        rows.push([
            "Total Visits",
            record.visitCount
        ]);


        rows.push([
            "Status",
            record.convertedToMember
                ? "Converted to Member"
                : "Visitor"
        ]);


        rows.push([]);


        rows.push([
            "Visit Date",
            "Cell",
            "Status"
        ]);


        const visits =

            visitorVisitRecords

                .filter(
                    function(visit) {

                        return (
                            String(
                                visit?.visitor_id
                            ) ===
                            String(
                                record.id
                            )
                        );

                    }
                )

                .sort(
                    function(a, b) {

                        return (

                            new Date(
                                b.visit_date ||
                                0
                            )

                            -

                            new Date(
                                a.visit_date ||
                                0
                            )

                        );

                    }
                );


        visits.forEach(
            function(visit) {

                rows.push([

                    formatDate(
                        visit.visit_date
                    ),

                    getCellName(
                        visit.cell_id
                    ),

                    displayValue(
                        visit.status
                    )

                ]);

            }
        );

    }


    const csv =

        rows

            .map(
                function(row) {

                    return row
                        .map(
                            csvEscape
                        )
                        .join(",");

                }
            )

            .join("\n");


    const blob =
        new Blob(
            [csv],
            {
                type:
                    "text/csv;charset=utf-8;"
            }
        );


    const url =
        URL.createObjectURL(
            blob
        );


    const link =
        document.createElement(
            "a"
        );


    const safeDate =

        String(
            record.date ||
            "record"
        )
        .replace(
            /[^a-zA-Z0-9-_]/g,
            "-"
        );


    link.href =
        url;


    link.download =

        `CMS_${getTypeLabel(
            type
        )
        .replace(
            /[^a-z0-9]+/gi,
            "_"
        )}_${safeDate}.csv`;


    document.body.appendChild(
        link
    );


    link.click();


    link.remove();


    URL.revokeObjectURL(
        url
    );

}


/* =====================================================
   PRINT RECORD
   ===================================================== */

function printRecord(
    type,
    id
) {

    const record =
        findRecord(
            type,
            id
        );


    if (
        !record
    ) {

        alert(
            "Record could not be found."
        );


        return;

    }


    if (
        type === "report"
    ) {

        printWeeklyReportRecord(
            record
        );


        return;

    }


    const printFrame =
        document.createElement(
            "iframe"
        );


    printFrame.setAttribute(
        "aria-hidden",
        "true"
    );


    printFrame.style.position =
        "fixed";


    printFrame.style.width =
        "0";


    printFrame.style.height =
        "0";


    printFrame.style.border =
        "0";


    function printField(
        label,
        value
    ) {

        return `

            <div class="field">

                <span class="label">
                    ${escapeHTML(label)}
                </span>

                <div class="value">
                    ${escapeHTML(
                        displayValue(value)
                    )}
                </div>

            </div>

        `;

    }


    let content =
        "";


    if (
        type ===
        "attendance"
    ) {

        const rows =

            (
                record.entries ||
                []
            )
            .map(
                function(entry) {

                    return `

                        <tr>

                            <td>
                                ${escapeHTML(
                                    entry.name
                                )}
                            </td>

                            <td>
                                ${escapeHTML(
                                    entry.phone
                                )}
                            </td>

                            <td>
                                ${escapeHTML(
                                    entry.year
                                )}
                            </td>

                            <td>
                                ${escapeHTML(
                                    entry.combination
                                )}
                            </td>

                            <td>
                                ${escapeHTML(
                                    entry.association ||
                                    "—"
                                )}
                            </td>

                            <td>
                                ${escapeHTML(
                                    entry.status
                                )}
                            </td>

                            <td>
                                ${escapeHTML(
                                    entry.type
                                )}
                            </td>

                        </tr>

                    `;

                }
            )
            .join("");


        content = `

            <h1>
                Attendance Record
            </h1>

            <p>
                <b>Cell:</b>
                ${escapeHTML(
                    record.cellName
                )}
            </p>

            <p>
                <b>Date:</b>
                ${escapeHTML(
                    formatDate(
                        record.date
                    )
                )}
            </p>

            <p>
                <b>Attendance Rate:</b>
                ${record.attendanceRate}%
            </p>

            <table>

                <thead>

                    <tr>

                        <th>
                            Person
                        </th>

                        <th>
                            Phone
                        </th>

                        <th>
                            Year
                        </th>

                        <th>
                            Combination
                        </th>

                        <th>
                            Association / Belongs To
                        </th>

                        <th>
                            Status
                        </th>

                        <th>
                            Type
                        </th>

                    </tr>

                </thead>

                <tbody>

                    ${rows}

                </tbody>

            </table>

        `;

    }


    else if (
        type ===
        "visitor"
    ) {

        const visitRows =

            visitorVisitRecords

                .filter(
                    function(visit) {

                        return (
                            String(
                                visit?.visitor_id
                            ) ===
                            String(
                                record.id
                            )
                        );

                    }
                )

                .sort(
                    function(a, b) {

                        return (

                            new Date(
                                b.visit_date ||
                                0
                            )

                            -

                            new Date(
                                a.visit_date ||
                                0
                            )

                        );

                    }
                )

                .map(
                    function(visit) {

                        return `

                            <tr>

                                <td>

                                    ${escapeHTML(
                                        formatDate(
                                            visit.visit_date
                                        )
                                    )}

                                </td>


                                <td>

                                    ${escapeHTML(
                                        getCellName(
                                            visit.cell_id
                                        )
                                    )}

                                </td>


                                <td>

                                    ${escapeHTML(
                                        displayValue(
                                            visit.status
                                        )
                                    )}

                                </td>

                            </tr>

                        `;

                    }
                )

                .join("");


        content = `

            <h1>
                Visitor Record
            </h1>


            ${printField(
                "Name",
                record.name
            )}


            ${printField(
                "Phone",
                record.phone
            )}


            ${printField(
                "Year",
                record.year
            )}


            ${printField(
                "Combination",
                record.combination
            )}


            ${printField(
                "Association",
                record.association
            )}


            ${printField(
                "Cell",
                record.cellName
            )}


            ${printField(
                "First Visit",
                formatDate(
                    record.firstVisit
                )
            )}


            ${printField(
                "Last Visit",
                formatDate(
                    record.lastVisit
                )
            )}


            ${printField(
                "Total Visits",
                record.visitCount
            )}


            ${printField(
                "Status",
                record.convertedToMember
                    ? "Converted to Member"
                    : "Visitor"
            )}


            <h2>
                Visit History
            </h2>


            <table>

                <thead>

                    <tr>

                        <th>
                            Date
                        </th>

                        <th>
                            Cell
                        </th>

                        <th>
                            Status
                        </th>

                    </tr>

                </thead>


                <tbody>

                    ${
                        visitRows ||

                        `
                            <tr>

                                <td
                                    colspan="3"
                                >
                                    No visit history found.
                                </td>

                            </tr>
                        `
                    }

                </tbody>

            </table>

        `;

    }


    else if (
        type ===
        "report"
    ) {

        const reportPhotos =
            record.original?.photoPaths ||
            record.original?.photo_paths ||
            [];


        const attendanceFields =
            record.attendance &&
            typeof record.attendance === "object" &&
            !Array.isArray(record.attendance)
                ? Object.entries(
                    record.attendance
                )
                    .filter(
                        function(entry) {

                            return (
                                entry[1] === null ||
                                typeof entry[1] !== "object"
                            );

                        }
                    )
                    .map(
                        function(entry) {

                            const label =
                                entry[0]
                                    .replace(
                                        /([A-Z])/g,
                                        " $1"
                                    )
                                    .replace(
                                        /[_-]+/g,
                                        " "
                                    )
                                    .replace(
                                        /^\w/,
                                        function(letter) {

                                            return letter.toUpperCase();

                                        }
                                    );


                            return printField(
                                label,
                                entry[1]
                            );

                        }
                    )
                    .join("")
                : printField(
                    "Summary",
                    record.attendance
                );


        content = `

            <h1>
                Weekly Report
            </h1>

            ${printField(
                "Cell",
                record.cellName
            )}

            ${printField(
                "Date",
                formatDate(
                    record.date
                )
            )}

            ${printField(
                "Meeting Location",
                record.meetingLocation
            )}

            ${printField(
                "Status",
                record.status
            )}

            <h2>
                Attendance Summary
            </h2>

            ${attendanceFields || printField(
                "Summary",
                "No attendance summary recorded."
            )}

            <h2>
                Report Details
            </h2>

            ${printField(
                "Members' Life",
                record.membersLife
            )}

            ${printField(
                "Activity Done",
                record.activityDone
            )}

            ${printField(
                "Challenges / Needs",
                record.challenges
            )}

            ${printField(
                "Follow-up Needed",
                record.followUp
            )}

            ${printField(
                "Next Week's Plan",
                record.nextWeekPlan
            )}

            ${printField(
                "Additional Comments",
                record.comments
            )}

            ${
                Array.isArray(reportPhotos)
                    ? reportPhotos
                        .map(
                            function(photoPath) {

                                return printField(
                                    "Meeting Photo",
                                    String(
                                        photoPath
                                    )
                                        .split("/")
                                        .pop()
                                );

                            }
                        )
                        .join("")
                    : ""
            }

        `;

    }


    else if (
        type ===
        "followup"
    ) {

        content = `

            <h1>
                Follow-up Record
            </h1>

            ${printField(
                "Member",
                record.memberName
            )}

            ${printField(
                "Phone",
                record.memberPhone
            )}

            ${printField(
                "Cell",
                record.cellName
            )}

            ${printField(
                "Date",
                formatDate(
                    record.date
                )
            )}

            ${printField(
                "Assigned To",
                record.assignedToName
            )}

            ${printField(
                "Priority",
                record.priority
            )}

            ${printField(
                "Status",
                record.status
            )}

            ${printField(
                "Reason",
                record.reason
            )}

            ${printField(
                "Details",
                record.details
            )}

            ${printField(
                "Action Taken",
                record.actionTaken
            )}

            ${printField(
                "Next Action",
                record.nextAction
            )}

        `;

    }


    else if (
        type ===
        "evangelism"
    ) {

        const peopleRows =
            record.people
                .map(
                    function(person) {

                        return `

                            <tr>

                                <td>
                                    ${escapeHTML(
                                        displayValue(
                                            person.name ||
                                            person.fullName
                                        )
                                    )}
                                </td>

                                <td>
                                    ${escapeHTML(
                                        displayValue(
                                            person.phone ||
                                            person.phoneNumber
                                        )
                                    )}
                                </td>

                                <td>
                                    ${escapeHTML(
                                        displayValue(
                                            person.year ||
                                            person.memberYear
                                        )
                                    )}
                                </td>

                                <td>
                                    ${escapeHTML(
                                        displayValue(
                                            person.combination ||
                                            person.memberCombination
                                        )
                                    )}
                                </td>

                                <td>
                                    ${person.isNew === true || person.isNew === "true"
                                        ? "Yes"
                                        : "No"}
                                </td>

                                <td>
                                    ${escapeHTML(
                                        displayValue(
                                            person.outcome
                                        )
                                    )}
                                </td>

                            </tr>

                        `;

                    }
                )
                .join("");


        content = `

            <h1>
                Evangelism Record
            </h1>

            ${printField(
                "Cell",
                record.cellName
            )}

            ${printField(
                "Date",
                formatDate(
                    record.date
                )
            )}

            ${printField(
                "Recorded By",
                record.leaderName
            )}

            ${printField(
                "Evangelism Type",
                record.evangelismType
            )}

            ${printField(
                "Location",
                record.location
            )}

            <h2>
                Summary
            </h2>

            ${printField(
                "People Reached",
                record.peopleReached
            )}

            ${printField(
                "New People",
                record.newPeople
            )}

            ${printField(
                "Saved",
                record.saved
            )}

            ${printField(
                "In Progress",
                record.inProgress
            )}

            ${printField(
                "Interested",
                record.interested
            )}

            ${printField(
                "Follow-up Needed",
                record.followUpNeeded
            )}

            ${printField(
                "Not Yet",
                record.notYet
            )}

            ${printField(
                "Details",
                record.details
            )}

            ${printField(
                "Next Action",
                record.nextAction
            )}

            <h2>
                People Reached
            </h2>

            ${
                peopleRows
                    ? `
                        <table>
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Phone</th>
                                    <th>Year</th>
                                    <th>Combination</th>
                                    <th>New?</th>
                                    <th>Outcome</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${peopleRows}
                            </tbody>
                        </table>
                    `
                    : "<p>No individual people were recorded.</p>"
            }

        `;

    }


    else {

        const originalFields =
            Object.entries(
                record.original || {}
            )
                .filter(
                    function(entry) {

                        return (
                            ![
                                "cell",
                                "cellid",
                                "cell_id",
                                "cellname",
                                "date",
                                "reportdate",
                                "report_date",
                                "createdat",
                                "created_at"
                            ].includes(
                                String(
                                    entry[0]
                                ).toLowerCase()
                            ) &&
                            (
                                entry[1] === null ||
                                ["string", "number", "boolean"].includes(
                                    typeof entry[1]
                                )
                            )
                        );

                    }
                )
                .map(
                    function(entry) {

                        return printField(
                            entry[0]
                                .replace(
                                    /([A-Z])/g,
                                    " $1"
                                )
                                .replace(
                                    /[_-]+/g,
                                    " "
                                ),
                            entry[1]
                        );

                    }
                )
                .join("");

        content = `

            <h1>
                ${escapeHTML(
                    getTypeLabel(
                        type
                    )
                )}
            </h1>


            ${printField(
                "Cell",
                record.cellName
            )}


            ${printField(
                "Date",
                formatDate(
                    record.date
                )
            )}


            ${originalFields}

        `;

    }


    document.body.appendChild(
        printFrame
    );


    printFrame.contentDocument.open();


    printFrame.contentDocument.write(`

        <!DOCTYPE html>

        <html>

            <head>

                <title>

                    CMS -
                    ${escapeHTML(
                        getTypeLabel(
                            type
                        )
                    )}

                </title>


                <style>

                    @page {
                        margin: 14mm;
                    }


                    body {

                        font-family:
                            Arial,
                            sans-serif;

                        margin:
                            0;

                        font-size:
                            11pt;

                        color:
                            #222;

                        line-height:
                            1.5;

                    }


                    h1 {

                        margin:
                            0 0 18px;

                        color:
                            #294895;

                        font-size:
                            22pt;

                    }


                    h2 {

                        margin:
                            22px 0 10px;

                        padding-bottom:
                            5px;

                        border-bottom:
                            1px solid #d5dbe5;

                        color:
                            #294895;

                        font-size:
                            14pt;

                        page-break-after:
                            avoid;

                    }


                    .field {

                        margin:
                            0 0 12px;

                        page-break-inside:
                            avoid;

                    }


                    .label {

                        display:
                            block;

                        margin-bottom:
                            3px;

                        color:
                            #596579;

                        font-size:
                            9pt;

                        font-weight:
                            700;

                        text-transform:
                            uppercase;

                    }


                    .value {

                        white-space:
                            pre-wrap;

                        overflow-wrap:
                            anywhere;

                    }


                    table {

                        width:
                            100%;

                        border-collapse:
                            collapse;

                        font-size:
                            9pt;

                    }


                    th,
                    td {

                        border:
                            1px solid #ccc;

                        padding:
                            8px;

                        text-align:
                            left;

                        vertical-align:
                            top;

                        overflow-wrap:
                            anywhere;

                    }


                    th {

                        background:
                            #f1f3f6;

                    }


                    thead {

                        display:
                            table-header-group;

                    }


                    tr {

                        page-break-inside:
                            avoid;

                    }


                    @media screen {

                        body {
                            max-width: 850px;
                            margin: 32px auto;
                            padding: 32px;
                            box-shadow: 0 2px 12px rgba(0, 0, 0, 0.12);
                        }

                    }

                </style>

            </head>


            <body>

                ${content}


            </body>

        </html>

    `);


    printFrame.contentDocument.close();


    const printWindow =
        printFrame.contentWindow;


    if (
        !printWindow
    ) {

        printFrame.remove();

        alert(
            "The print dialog could not be opened. Please try again."
        );


        return;

    }


    printWindow.addEventListener(
        "afterprint",
        function() {

            printFrame.remove();

        },
        {
            once: true
        }
    );


    printWindow.focus();

    printWindow.print();

}


async function printWeeklyReportRecord(
    record
) {

    const report =
        record.original || {};


    const attendanceRecord =
        getAllRecords().find(
            function(item) {

                return (
                    item.type === "attendance" &&
                    String(item.cellId) === String(record.cellId) &&
                    formatDate(item.date) === formatDate(record.date)
                );

            }
        );


    const attendance =
        getReportAttendanceSummary(
            record,
            attendanceRecord
        );


    let reportPhotosMarkup =
        "";


    const photoPaths =
        getReportPhotoPaths(report);


    if (
        Array.isArray(photoPaths) &&
        photoPaths.length
    ) {

        try {

            if (
                !cmsRecordsSupabase
            ) {

                throw new Error(
                    "Report photo storage is not available."
                );

            }


            const photoUrls =
                await Promise.all(
                    photoPaths
                        .map(
                            function(path) {

                                return getRecordReportPhotoSignedUrl(path);

                            }
                        )
                );


            reportPhotosMarkup = `
                <div class="report-photo-gallery">
                    ${photoUrls.map(
                        function(url, index) {

                            return `
                                <figure>
                                    <img src="${escapeHTML(url)}" alt="Weekly report photo ${index + 1}">
                                </figure>
                            `;

                        }
                    ).join("")}
                </div>
            `;

        }

        catch (error) {

            console.error(
                "CMS Records report print photo error:",
                error
            );

            alert(
                "The report photos could not be loaded for printing. Please try again."
            );


            return;

        }

    }


    function printSection(
        title,
        value
    ) {

        const text =
            displayValue(value) === "—"
                ? "No information provided."
                : String(value);


        return `
            <div class="section">
                <h2>${escapeHTML(title)}</h2>
                <p>${escapeHTML(text)}</p>
            </div>
        `;

    }


    const printFrame =
        document.createElement(
            "iframe"
        );


    printFrame.setAttribute(
        "aria-hidden",
        "true"
    );


    printFrame.style.position =
        "fixed";


    printFrame.style.width =
        "0";


    printFrame.style.height =
        "0";


    printFrame.style.border =
        "0";


    printFrame.onload =
        function() {

            const printWindow =
                printFrame.contentWindow;


            if (!printWindow) {

                printFrame.remove();

                console.error(
                    "CMS Records could not access the report print frame."
                );

                return;

            }


            printWindow.addEventListener(
                "afterprint",
                function() {

                    printFrame.remove();

                },
                {
                    once: true
                }
            );


            printWindow.focus();

            printWindow.print();

        };


    document.body.appendChild(
        printFrame
    );


    const printWindow =
        printFrame.contentWindow;


    if (!printWindow) {

        printFrame.remove();

        alert(
            "The print dialog could not be opened. Please try again."
        );


        return;

    }


    printWindow.document.open();

    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>CMS Weekly Report - ${escapeHTML(record.cellName)} - ${escapeHTML(String(record.date || ""))}</title>
            <style>
                @page { margin: 14mm; }
                body {
                    font-family: Arial, sans-serif;
                    margin: 0;
                    color: #222;
                    font-size: 11pt;
                    line-height: 1.6;
                }
                h1 {
                    color: #294895;
                    font-size: 22pt;
                    page-break-after: avoid;
                }
                h2 {
                    color: #294895;
                    border-bottom: 1px solid #ddd;
                    padding-bottom: 6px;
                    margin-top: 25px;
                    page-break-after: avoid;
                }
                .info {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 10px;
                    background: #f5f7fb;
                    padding: 15px;
                }
                .attendance {
                    display: grid;
                    grid-template-columns: repeat(4, 1fr);
                    gap: 10px;
                }
                .box {
                    background: #f5f7fb;
                    padding: 12px;
                    text-align: center;
                }
                .box strong {
                    display: block;
                    font-size: 20px;
                }
                .section {
                    margin-top: 20px;
                    page-break-inside: avoid;
                }
                .section p {
                    white-space: pre-wrap;
                }
                .report-photo-gallery {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 10px;
                }
                .report-photo-gallery img {
                    height: 180px;
                    max-width: 100%;
                    object-fit: contain;
                    page-break-inside: avoid;
                }
                @media screen {
                    body { margin: 32px; }
                }
            </style>
        </head>
        <body>
            <h1>CELL MANAGEMENT SYSTEM</h1>
            <div>WEEKLY CELL REPORT</div>
            <br>
            <div class="info">
                <div><strong>Cell</strong><br>${escapeHTML(displayValue(record.cellName))}</div>
                <div><strong>Date</strong><br>${escapeHTML(formatDate(record.date))}</div>
                <div><strong>Meeting Location</strong><br>${escapeHTML(displayValue(record.meetingLocation))}</div>
                <div><strong>Status</strong><br>${escapeHTML(displayValue(record.status))}</div>
            </div>
            <h2>Attendance</h2>
            <div class="attendance">
                <div class="box">Total<strong>${attendance.total}</strong></div>
                <div class="box">Members<strong>${attendance.membersTotal}</strong></div>
                <div class="box">Present<strong>${attendance.present}</strong></div>
                <div class="box">Absent<strong>${attendance.absent}</strong></div>
                <div class="box">Late<strong>${attendance.late}</strong></div>
                <div class="box">Excused<strong>${attendance.excused}</strong></div>
                <div class="box">Visitors<strong>${attendance.visitorTotal}</strong></div>
                <div class="box">Rate<strong>${attendance.rate}%</strong></div>
            </div>
            ${printSection("Members' Life", record.membersLife)}
            ${printSection("Activity Done", record.activityDone)}
            ${printSection("Challenges / Needs", record.challenges)}
            ${printSection("Follow-up Needed", record.followUp)}
            ${printSection("Next Week's Plan", record.nextWeekPlan)}
            ${printSection("Additional Comments", record.comments)}
            ${reportPhotosMarkup}
        </body>
        </html>
    `);


    printWindow.document.close();

}


/* =====================================================
   MODAL DOWNLOAD
   ===================================================== */

if (
    downloadRecordButton
) {

    downloadRecordButton.addEventListener(
        "click",
        function() {

            if (
                selectedRecord
            ) {

                downloadRecord(
                    selectedRecord.type,
                    selectedRecord.id
                );

            }

        }
    );

}


/* =====================================================
   MODAL PRINT
   ===================================================== */

if (
    printRecordButton
) {

    printRecordButton.addEventListener(
        "click",
        function() {

            if (
                selectedRecord
            ) {

                printRecord(
                    selectedRecord.type,
                    selectedRecord.id
                );

            }

        }
    );

}


/* =====================================================
   PRINT PAGE
   ===================================================== */

if (
    printButton
) {

    printButton.addEventListener(
        "click",
        function() {

            window.print();

        }
    );

}


/* =====================================================
   LOCAL SAVE HELPERS
   ===================================================== */

function saveAttendanceRecords() {

    localStorage.setItem(
        "cmsAttendance",
        JSON.stringify(
            attendanceRecords
        )
    );

}


function saveReportRecords() {

    localStorage.setItem(
        "cmsWeeklyReports",
        JSON.stringify(
            weeklyReports
        )
    );

}


function saveFollowUpRecords() {

    localStorage.setItem(
        "cmsFollowUps",
        JSON.stringify(
            followUps
        )
    );

}


function saveEvangelismRecords() {

    localStorage.setItem(
        "cmsEvangelism",
        JSON.stringify(
            evangelismRecords
        )
    );

}


/* =====================================================
   DELETE LINKED RECORD
   ===================================================== */

function deleteLinkedCmsRecord(
    sourceType,
    sourceId
) {

    let records =
        [];


    try {

        records =
            JSON.parse(
                localStorage.getItem(
                    "cmsRecords"
                )
            ) ||
            [];

    }

    catch {

        records =
            [];

    }


    records =
        records.filter(
            function(record) {

                return !(
                    record.sourceType ===
                        sourceType

                    &&

                    String(
                        record.sourceId
                    ) ===
                    String(
                        sourceId
                    )
                );

            }
        );


    localStorage.setItem(
        "cmsRecords",
        JSON.stringify(
            records
        )
    );

}


/* =====================================================
   DELETE RECORD
   ===================================================== */

function deleteRecord(
    type,
    id
) {

    const record =
        findRecord(
            type,
            id
        );


    if (
        !record
    ) {

        alert(
            "Record could not be found."
        );


        return;

    }


    /*
       IMPORTANT:
       Visitors have linked visit history.
       They must not be deleted from Records Center.
    */

    if (
        type ===
        "visitor"
    ) {

        alert(
            "Visitors cannot be deleted from Records Center because their visit history is linked to this record."
        );


        return;

    }


    if (
        !confirm(
            "Are you sure you want to delete this record?"
        )
    ) {

        return;

    }


    if (
        type ===
        "attendance"
    ) {

        attendanceRecords =
            attendanceRecords.filter(
                function(item) {

                    return (
                        String(
                            item.id
                        ) !==
                        String(
                            id
                        )
                    );

                }
            );


        saveAttendanceRecords();

    }


    else if (
        type ===
        "report"
    ) {

        weeklyReports =
            weeklyReports.filter(
                function(item) {

                    return (
                        String(
                            item.id
                        ) !==
                        String(
                            id
                        )
                    );

                }
            );


        saveReportRecords();

    }


    else if (
        type ===
        "followup"
    ) {

        followUps =
            followUps.filter(
                function(item) {

                    return (
                        String(
                            item.id
                        ) !==
                        String(
                            id
                        )
                    );

                }
            );


        saveFollowUpRecords();


        deleteLinkedCmsRecord(
            "Follow-up",
            id
        );

    }


    else if (
        type ===
        "evangelism"
    ) {

        evangelismRecords =
            evangelismRecords.filter(
                function(item) {

                    return (
                        String(
                            item.id
                        ) !==
                        String(
                            id
                        )
                    );

                }
            );


        saveEvangelismRecords();


        deleteLinkedCmsRecord(
            "Evangelism",
            id
        );

    }


    refreshAllData();


    updateSummary();


    renderRecords();


    closeRecordsModal();

}


/* =====================================================
   EXPORT ALL
   ===================================================== */

if (
    exportAllButton
) {

    exportAllButton.addEventListener(
        "click",
        function() {

            const backup = {

                exportedAt:
                    new Date()
                        .toISOString(),


                cells:
                    getLocalCells(),


                leaders:
                    readStorageArray(
                        [
                            "cmsCellLeaders",
                            "cmsLeaders"
                        ]
                    ),


                members:
                    getLocalMembers(),


                attendance:
                    attendanceRecords,


                weeklyReports:
                    weeklyReports,


                followUps:
                    followUps,


                evangelism:
                    evangelismRecords,


                visitors:
                    visitorRecords,


                visitorVisits:
                    visitorVisitRecords,


                recordsCenter:
                    readStorageArray(
                        [
                            "cmsRecords"
                        ]
                    )

            };


            const blob =
                new Blob(
                    [
                        JSON.stringify(
                            backup,
                            null,
                            2
                        )
                    ],
                    {
                        type:
                            "application/json"
                    }
                );


            const url =
                URL.createObjectURL(
                    blob
                );


            const link =
                document.createElement(
                    "a"
                );


            link.href =
                url;


            link.download =
                "CMS-Full-Backup.json";


            document.body.appendChild(
                link
            );


            link.click();


            link.remove();


            URL.revokeObjectURL(
                url
            );

        }
    );

}


/* =====================================================
   SEARCH
   ===================================================== */

if (
    recordSearch
) {

    recordSearch.addEventListener(
        "input",
        function() {

            renderRecords();


            updateSummary(
                getFilteredRecords()
            );

        }
    );

}


/* =====================================================
   DATE FILTER
   ===================================================== */

if (
    recordDate
) {

    recordDate.addEventListener(
        "change",
        function() {

            renderRecords();


            updateSummary(
                getFilteredRecords()
            );

        }
    );

}


/* =====================================================
   CLEAR FILTERS
   ===================================================== */

if (
    clearFiltersButton
) {

    clearFiltersButton.addEventListener(
        "click",
        function() {

            if (
                recordSearch
            ) {

                recordSearch.value =
                    "";

            }


            if (
                recordDate
            ) {

                recordDate.value =
                    "";

            }

            linkedCellId =
                "";

            linkedDateStart =
                "";

            linkedDateEnd =
                "";

            if (linkedRecordsNotice) {

                linkedRecordsNotice.hidden =
                    true;

                linkedRecordsNotice.textContent =
                    "";

            }


            currentType =
                "all";


            recordTabs.forEach(
                function(tab) {

                    tab.classList.remove(
                        "active"
                    );

                }
            );


            const allTab =
                document.querySelector(
                    '[data-type="all"]'
                );


            if (
                allTab
            ) {

                allTab.classList.add(
                    "active"
                );

            }


            renderRecords();


            updateSummary(
                getFilteredRecords()
            );

        }
    );

}


/* =====================================================
   TABS
   ===================================================== */

recordTabs.forEach(
    function(tab) {

        tab.addEventListener(
            "click",
            async function() {

                if (
                    tab.dataset.type === "media"
                ) {

                    const canOpenMedia =
                        await recordsMediaAccessReady;


                    if (
                        !canOpenMedia
                    ) {

                        return;

                    }

                }


                recordTabs.forEach(
                    function(item) {

                        item.classList.remove(
                            "active"
                        );

                    }
                );


                tab.classList.add(
                    "active"
                );


                currentType =
                    tab.dataset.type ||
                    "all";


                renderRecords();


                updateSummary(
                    getFilteredRecords()
                );

            }
        );

    }
);


if (
    mediaLibraryGallery
) {

    mediaLibraryGallery.addEventListener(
        "click",
        function(event) {

            const reportButton =
                event.target.closest(
                    "[data-media-report-id]"
                );


            if (
                !reportButton
            ) {

                return;

            }


            viewRecord(
                "report",
                reportButton.dataset.mediaReportId
            );

        }
    );

}


/* =====================================================
   STORAGE EVENTS
   ===================================================== */

window.addEventListener(
    "storage",
    function(event) {

        const watched = [

            ...ATTENDANCE_KEYS,

            ...REPORT_KEYS,

            ...FOLLOW_UP_KEYS,

            ...EVANGELISM_KEYS,

            "cmsCells",

            "cmsCellLeaders",

            "cmsLeaders",

            "cmsMembers",

            "cmsRecords"

        ];


        if (
            watched.includes(
                event.key
            )
        ) {

            refreshAllData();


            renderRecords();


            updateSummary();


            if (
                recordsLiveReferenceLoaded
            ) {

                loadAllRecordsLiveData()
                    .then(
                        function() {
                            renderRecords();

                            updateSummary();

                        }
                    )
                    .catch(function(error) {

                        console.error(
                            "CMS Records: live data refresh failed:",
                            error
                        );

                    });

            }

        }

    }
);


/* =====================================================
   CUSTOM RECORD UPDATE EVENT
   ===================================================== */

window.addEventListener(
    "cmsRecordsUpdated",
    function() {

        refreshAllData();


        renderRecords();


        updateSummary();


        if (
            recordsLiveReferenceLoaded
        ) {

            loadAllRecordsLiveData()
                .then(
                    function() {
                        renderRecords();

                        updateSummary();

                    }
                )
                .catch(function(error) {

                    console.error(
                        "CMS Records: live data refresh failed:",
                        error
                    );

                });

        }

    }
);


/* =====================================================
   DYNAMIC SCRIPT LOADER
   ===================================================== */

function loadRecordsScript(
    src
) {

    return new Promise(
        function(resolve, reject) {

            const existing =
                document.querySelector(
                    `script[src="${src}"]`
                );


            if (
                existing
            ) {

                if (
                    existing.dataset
                        .cmsLoaded ===
                    "true"
                ) {

                    resolve();


                    return;

                }


                existing.addEventListener(
                    "load",
                    function() {

                        resolve();

                    },
                    {
                        once:
                            true
                    }
                );


                existing.addEventListener(
                    "error",
                    function() {

                        reject(
                            new Error(
                                `Unable to load ${src}`
                            )
                        );

                    },
                    {
                        once:
                            true
                    }
                );


                return;

            }


            const script =
                document.createElement(
                    "script"
                );


            script.src =
                src;


            script.async =
                false;


            script.addEventListener(
                "load",
                function() {

                    script.dataset.cmsLoaded =
                        "true";


                    resolve();

                },
                {
                    once:
                        true
                }
            );


            script.addEventListener(
                "error",
                function() {

                    reject(
                        new Error(
                            `Unable to load ${src}`
                        )
                    );

                },
                {
                    once:
                        true
                }
            );


            document.head.appendChild(
                script
            );

        }
    );

}


/* =====================================================
   ENSURE SUPABASE
   ===================================================== */

async function ensureRecordsSupabaseClient() {

    if (
        window.supabaseClient
    ) {

        cmsRecordsSupabase =
            window.supabaseClient;


        return cmsRecordsSupabase;

    }


    try {

        if (
            !window.supabase
        ) {

            await loadRecordsScript(
                "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"
            );

        }


        if (
            !window.supabaseClient
        ) {

            await loadRecordsScript(
                "supabase.js"
            );

        }


        for (
            let attempt =
                0;

            attempt <
            40;

            attempt++
        ) {

            if (
                window.supabaseClient
            ) {

                cmsRecordsSupabase =
                    window.supabaseClient;


                return cmsRecordsSupabase;

            }


            await new Promise(
                function(resolve) {

                    setTimeout(
                        resolve,
                        50
                    );

                }
            );

        }

    }

    catch (error) {

        console.warn(
            "CMS Records: automatic Supabase loading failed.",
            error
        );

    }


    return null;

}


/* =====================================================
   LOAD LIVE MEMBERS / CELLS
   ===================================================== */

async function loadRecordsLiveReferenceData() {

    const supabase =
        await ensureRecordsSupabaseClient();


    if (
        !supabase
    ) {

        console.warn(
            "CMS Records: using local member/cell data only."
        );


        return false;

    }


    try {

        const [
            cellsResult,
            membersResult
        ] =

            await Promise.all(

                [

                    supabase
                        .from(
                            "cells"
                        )
                        .select(
                            `
                                id,
                                name,
                                description,
                                active,
                                created_at,
                                updated_at
                            `
                        )
                        .order(
                            "created_at",
                            {
                                ascending:
                                    true
                            }
                        ),


                    supabase
                        .from(
                            "members"
                        )
                        .select(
                            `
                                id,
                                cell_id,
                                first_name,
                                last_name,
                                phone,
                                email,
                                gender,
                                year_of_study,
                                combination,
                                date_joined,
                                active,
                                notes,
                                created_at,
                                updated_at
                            `
                        )
                        .order(
                            "created_at",
                            {
                                ascending:
                                    true
                            }
                        )

                ]

            );


        if (
            cellsResult.error
        ) {

            console.warn(
                "CMS Records: live cells lookup failed:",
                cellsResult.error
            );

        }

        else if (
            Array.isArray(
                cellsResult.data
            )
        ) {

            cells =
                cellsResult.data;

        }


        if (
            membersResult.error
        ) {

            console.warn(
                "CMS Records: live members lookup failed:",
                membersResult.error
            );

        }

        else if (
            Array.isArray(
                membersResult.data
            )
        ) {

            members =
                membersResult.data
                    .map(
                        function(member) {

                            const fullName =

                                [
                                    member.first_name,
                                    member.last_name
                                ]
                                .filter(
                                    Boolean
                                )
                                .join(" ")
                                .trim();


                            return {

                                id:
                                    member.id,

                                name:
                                    fullName,

                                fullName:
                                    fullName,

                                memberName:
                                    fullName,

                                phone:
                                    member.phone ||
                                    "",

                                email:
                                    member.email ||
                                    "",

                                gender:
                                    member.gender ||
                                    "",

                                year:
                                    member.year_of_study ||
                                    "",

                                yearOfStudy:
                                    member.year_of_study ||
                                    "",

                                year_of_study:
                                    member.year_of_study ||
                                    "",

                                combination:
                                    member.combination ||
                                    "",

                                cellId:
                                    member.cell_id,

                                dateJoined:
                                    member.date_joined ||
                                    "",

                                active:
                                    member.active !==
                                    false,

                                notes:
                                    member.notes ||
                                    "",

                                createdAt:
                                    member.created_at,

                                updatedAt:
                                    member.updated_at

                            };

                        }
                    );

        }


        recordsLiveReferenceLoaded =
            true;


        console.log(
            "CMS Records: live reference data loaded.",
            {

                cells:
                    cells.length,

                members:
                    members.length

            }
        );


        return true;

    }

    catch (error) {

        console.error(
            "CMS Records: live reference loading error:",
            error
        );


        return false;

    }

}


/* =====================================================
   LOAD LIVE VISITORS + VISIT HISTORY
   ===================================================== */

async function loadRecordsLiveVisitors() {

    const supabase =
        await ensureRecordsSupabaseClient();


    if (
        !supabase
    ) {

        return false;

    }


    try {

        const [
            visitorsResult,
            visitsResult
        ] =

            await Promise.all(

                [

                    supabase
                        .from(
                            "visitors"
                        )
                        .select(
                            `
                                id,
                                full_name,
                                phone,
                                year_of_study,
                                combination,
                                association,
                                cell_id,
                                first_visit_date,
                                last_visit_date,
                                visit_count,
                                converted_to_member,
                                created_at,
                                updated_at
                            `
                        )
                        .order(
                            "last_visit_date",
                            {
                                ascending:
                                    false
                            }
                        )
                        .order(
                            "created_at",
                            {
                                ascending: false
                            }
                        ),


                    supabase
                        .from(
                            "visitor_visits"
                        )
                        .select(
                            `
                                id,
                                visitor_id,
                                cell_id,
                                visit_date,
                                status,
                                attendance_session_id,
                                created_at
                            `
                        )
                        .order(
                            "visit_date",
                            {
                                ascending:
                                    false
                            }
                        )
                        .order(
                            "created_at",
                            {
                                ascending: false
                            }
                        )

                ]

            );


        if (
            visitorsResult.error
        ) {

            console.warn(
                "CMS Records: live visitors lookup failed:",
                visitorsResult.error
            );


            return false;

        }


        visitorRecords =
            Array.isArray(
                visitorsResult.data
            )
                ? visitorsResult.data
                : [];


        if (
            visitsResult.error
        ) {

            console.warn(
                "CMS Records: live visitor visit history lookup failed:",
                visitsResult.error
            );


            visitorVisitRecords =
                [];

        }

        else {

            visitorVisitRecords =
                Array.isArray(
                    visitsResult.data
                )
                    ? visitsResult.data
                    : [];

        }


        console.log(
            "CMS Records: live visitors loaded.",
            {

                visitors:
                    visitorRecords.length,

                visits:
                    visitorVisitRecords.length

            }
        );


        return true;

    }

    catch (error) {

        console.error(
            "CMS Records: live visitors loading error:",
            error
        );


        return false;

    }

}


async function loadAllRecordsLiveData() {

    await Promise.all([
        loadRecordsLiveReferenceData(),
        loadRecordsLiveVisitors()
    ]);

}


/* =====================================================
   PUBLIC FUNCTIONS
   ===================================================== */

window.viewRecord =
    viewRecord;


window.viewVisitorGroup =
    viewVisitorGroup;


window.viewVisitorInGroup =
    viewVisitorInGroup;


window.downloadRecord =
    downloadRecord;


window.deleteRecord =
    deleteRecord;


window.printRecord =
    printRecord;


/* =====================================================
   INITIALIZE RECORDS CENTER
   ===================================================== */

async function initializeRecordsCenter() {

    refreshAllData();


    /*
       Render local records immediately.
    */

    updateSummary();


    renderRecords();


    await loadAllRecordsLiveData();

    updateSummary();

    renderRecords();

    applyDashboardRecordLink();

    console.log(
        "CMS Records Center loaded successfully."
    );

}


initializeRecordsCenter();