import { useEffect, useState, type ChangeEvent } from 'react';
import {
  Badge, Button, Calendar, Card, Container, DataList, Dialog, Field, Footer, Grid, Heading, Input, LinkButton, Navbar,
  Section, Skeleton, SkeletonGroup, Stack, Text, ToastProvider, colorModes, themeAttributes, themeNames, useToast,
  type ButtonVariant, type ColorMode, type ThemeName,
} from '../src';
import { events, labels, sources } from './calendar-data';

const REPO = 'https://github.com/stragari02/react-ui-kit';
const variants: ButtonVariant[] = ['primary', 'secondary', 'outline', 'ghost', 'glow', 'glass', 'link'];

function Feedback() {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Stack direction="row" gap={3} wrap>
        <Button onClick={() => toast.show({ message: 'Changes saved', tone: 'success' })}>Show toast</Button>
        <Button variant="outline" onClick={() => setOpen(true)}>
          Open dialog
        </Button>
      </Stack>
      <Dialog
        open={open}
        title="Delete this item?"
        description="You can undo it from the notice that appears next."
        onClose={(value) => {
          setOpen(false);
          if (value === 'delete')
            toast.show({ message: 'Item deleted', action: { label: 'Undo', onAction: () => toast.show({ message: 'Item restored' }) } });
        }}
      >
        <form method="dialog">
          <Stack direction="row" gap={3} justify="end">
            <Button type="submit" variant="ghost" value="cancel" autoFocus>
              Cancel
            </Button>
            <Button type="submit" value="delete">
              Delete
            </Button>
          </Stack>
        </form>
      </Dialog>
    </>
  );
}

function EmailField() {
  const [email, setEmail] = useState('');
  const [touched, setTouched] = useState(false);
  const invalid = touched && !/^\S+@\S+\.\S+$/.test(email);
  return (
    <Field label="Email" hint="Leave the field to validate it." error={invalid ? 'Enter a valid email address.' : undefined}>
      <Input type="email" autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} onBlur={() => setTouched(true)} />
    </Field>
  );
}

export function App() {
  const [theme, setTheme] = useState<ThemeName>('graphite');
  const [mode, setMode] = useState<ColorMode>('system');

  useEffect(() => {
    for (const [name, value] of Object.entries(themeAttributes({ theme, mode }))) document.documentElement.setAttribute(name, value);
  }, [theme, mode]);

  return (
    <ToastProvider labels={{ region: 'Notifications', close: 'Close', actionsAvailable: 'An action is available' }}>
      <Navbar variant="glass" sticky>
        <Navbar.Brand href="#top">React UI Kit</Navbar.Brand>
        <Navbar.Menu id="menu" toggleLabel="Menu" label="Main">
          <Navbar.Link href="#components">Components</Navbar.Link>
          <Navbar.Link href="#calendar">Calendar</Navbar.Link>
        </Navbar.Menu>
      </Navbar>

      <main id="top">
        <Section size="sm">
          <Section.Header>
            <Heading level={1}>React UI Kit</Heading>
            <Text variant="lead">React 19 and TypeScript components styled with CSS layers and design tokens.</Text>
          </Section.Header>
          <Section.Body>
            <div className="demo-controls">
              <label>
                Theme
                <select value={theme} onChange={(e: ChangeEvent<HTMLSelectElement>) => setTheme(e.target.value as ThemeName)}>
                  {themeNames.map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              </label>
              <label>
                Mode
                <select value={mode} onChange={(e: ChangeEvent<HTMLSelectElement>) => setMode(e.target.value as ColorMode)}>
                  {colorModes.map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              </label>
            </div>
          </Section.Body>
          <Section.Actions>
            <LinkButton href={REPO}>View source</LinkButton>
          </Section.Actions>
        </Section>

        <Section id="components" size="sm" tone="elevated">
          <Section.Header>
            <Heading level={2}>Components</Heading>
          </Section.Header>
          <Section.Body>
            <Stack gap={6}>
              <Stack direction="row" gap={3} wrap>
                {variants.map((variant) => (
                  <Button key={variant} variant={variant}>
                    {variant}
                  </Button>
                ))}
              </Stack>
              <Grid min="17rem" columns={3} gap={5}>
                <Card>
                  <Card.Body>
                    <Heading level={3} size="lg">
                      Card and data list
                    </Heading>
                    <div>
                      <Badge tone="success" dot>
                        Active
                      </Badge>
                    </div>
                    <DataList items={[{ label: 'Tokens', value: 'CSS variables' }, { label: 'Themes', value: themeNames.length }]} />
                  </Card.Body>
                </Card>
                <Card variant="outline">
                  <Card.Body>
                    <Heading level={3} size="lg">
                      Form field
                    </Heading>
                    <EmailField />
                  </Card.Body>
                </Card>
                <Card variant="outline">
                  <Card.Body>
                    <Heading level={3} size="lg">
                      Feedback
                    </Heading>
                    <Feedback />
                    <SkeletonGroup label="Loading example">
                      <Skeleton lines={3} />
                    </SkeletonGroup>
                  </Card.Body>
                </Card>
              </Grid>
            </Stack>
          </Section.Body>
        </Section>

        <Section id="calendar" size="sm" container="wide">
          <Section.Header>
            <Heading level={2}>Calendar</Heading>
            <Text>Day, week and month views with filters, search and side panel.</Text>
          </Section.Header>
          <Section.Body>
            <Calendar
              locale="en"
              labels={labels}
              sources={sources}
              events={events}
              initialDate="2026-12-15"
              shiftFrom="2026-12-15"
              workspace="Demo"
            />
          </Section.Body>
        </Section>
      </main>

      <Footer>
        <Container>
          <Text size="sm">Built by Ariel Arteaga</Text>
        </Container>
      </Footer>
    </ToastProvider>
  );
}
