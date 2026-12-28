select status, count(*)
from public."Eventi"
group by status;
