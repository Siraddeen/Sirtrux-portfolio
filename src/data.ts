import catalogue from '../shared/catalogue.json'
import { projectSchema, type Project } from '@sirtrux/contracts'
export { fixtures, projectSchema, type Project } from '@sirtrux/contracts'
export const localProjects: Project[] = projectSchema.array().parse(catalogue)
export const profile = {
  website: 'https://siraddeen.in/',
  portfolio: 'https://portfolio.siraddeen.in/',
  github: 'https://github.com/Siraddeen',
  linkedin: 'https://www.linkedin.com/in/siraddeen',
  email: 'siraddeen15@gmail.com',
  video: '2L0VpPQgbIE',
}
export const hasModel = (p: Project) => Boolean(p.fixture || p.model)
