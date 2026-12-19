import React from 'react';
import { Redirect } from '@docusaurus/router';

// old url /competition -> /competitions
export default function CompetitionRedirect() {
  return <Redirect to="/competitions" />;
}
