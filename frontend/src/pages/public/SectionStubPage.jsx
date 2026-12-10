import { Link } from 'react-router-dom';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Alert } from '../../components/ui/Alert.jsx';
import { Card } from '../../components/ui/Card.jsx';

export const SectionStubPage = ({ title, eyebrow = 'Planned Module', phase, description }) => {
  return (
    <div>
      <PageHeader title={title} eyebrow={eyebrow} subtitle={description} />
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <Card>
          <Alert variant="info" title={`Scheduled for ${phase}`}>
            <p>
              This route is part of the Phase 1 architectural shell. Its real backend API, database
              models, and interactive UI will be implemented in <strong>{phase}</strong> without
              placeholder fake data.
            </p>
          </Alert>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/"
              className="rounded-md bg-navy-900 px-4 py-2 text-sm font-medium text-white hover:bg-navy-800"
            >
              Return to Home
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
};
