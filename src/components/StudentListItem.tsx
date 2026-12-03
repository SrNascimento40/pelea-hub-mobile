import React from 'react';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { ListRow } from '@/components/ui/ListRow';
import { Student } from '@/types';

interface StudentListItemProps {
  student: Student;
  onPress: () => void;
  /** Esconde o horário no subtítulo (quando a lista já está agrupada ou filtrada por horário). */
  hideSchedule?: boolean;
}

export function StudentListItem({ student, onPress, hideSchedule }: StudentListItemProps) {
  const subtitle = !hideSchedule && student.scheduleName ? `${student.scheduleName} · ${student.email}` : student.email;
  return (
    <ListRow
      onPress={onPress}
      showChevron
      leading={<Avatar name={student.fullName} photoUrl={student.photoUrl} />}
      title={student.fullName}
      subtitle={subtitle}
      trailing={
        student.status === 'inactive' ? <Badge label="Inativo" tone="neutral" /> : <Badge label="Ativo" tone="success" />
      }
    />
  );
}
